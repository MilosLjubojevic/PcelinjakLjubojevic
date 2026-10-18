"use server"

import { z } from "zod"
import { requireAdmin } from "@/lib/supabase/admin-guard"
import { revalidatePath } from "next/cache"

const priceOptionSchema = z.object({
  id: z.number().int().positive().optional(),
  size: z.coerce.number().positive("Težina mora biti veća od 0").transform(String),
  price: z.coerce.number().positive("Cijena mora biti veća od 0").transform(String),
  stock: z.number().int().min(0, "Zaliha ne može biti negativna"),
})

const productSchema = z.object({
  product_name: z.string().trim().min(1, "Naziv je obavezan"),
  desc: z.string().trim(),
  image: z.string().trim(),
  alt: z.string().trim(),
  type: z.string().trim().min(1),
  priceOptions: z
    .array(priceOptionSchema)
    .min(1, "Potrebna je barem jedna opcija cijene sa cijenom i zalihom"),
})

export async function createProduct(formData: unknown) {
  const supabase = await requireAdmin()
  const parsed = productSchema.safeParse(formData)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Neispravni podaci o proizvodu.")
  }
  const data = parsed.data

  const { data: product, error } = await supabase
    .from("Products")
    .insert({
      product_name: data.product_name,
      desc: data.desc,
      image: data.image,
      alt: data.alt,
      type: data.type,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  const { error: optError } = await supabase
    .from("Product_price_options")
    .insert(
      data.priceOptions.map((opt) => ({
        product_id: product.id,
        size: opt.size,
        price: opt.price,
        stock: opt.stock,
      }))
    )
  if (optError) throw new Error(optError.message)

  revalidatePath("/admin")
  revalidatePath("/proizvodi")
}

export async function updateProduct(id: number, formData: unknown) {
  const supabase = await requireAdmin()
  const parsed = productSchema.safeParse(formData)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Neispravni podaci o proizvodu.")
  }
  const data = parsed.data

  const { error } = await supabase
    .from("Products")
    .update({
      product_name: data.product_name,
      desc: data.desc,
      image: data.image,
      alt: data.alt,
      type: data.type,
    })
    .eq("id", id)

  if (error) throw new Error(error.message)

  // Delete existing price options and re-insert
  await supabase.from("Product_price_options").delete().eq("product_id", id)

  const { error: optError } = await supabase
    .from("Product_price_options")
    .insert(
      data.priceOptions.map((opt) => ({
        product_id: id,
        size: opt.size,
        price: opt.price,
        stock: opt.stock,
      }))
    )
  if (optError) throw new Error(optError.message)

  revalidatePath("/admin")
  revalidatePath("/proizvodi")
}

export async function deleteProduct(id: number) {
  const supabase = await requireAdmin()

  await supabase.from("Product_price_options").delete().eq("product_id", id)

  const { error } = await supabase.from("Products").delete().eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath("/admin")
  revalidatePath("/proizvodi")
}

export async function updateOrderSent(orderId: number, sent: boolean) {
  const supabase = await requireAdmin()

  const { error } = await supabase
    .from("Orders")
    .update({ sent })
    .eq("id", orderId)

  if (error) throw new Error(error.message)

  revalidatePath("/admin/narudzbe")
}

export async function deleteOrder(orderId: number) {
  const supabase = await requireAdmin()

  const { data: order, error: orderFetchError } = await supabase
    .from("Orders")
    .select("sent")
    .eq("id", orderId)
    .single()

  if (orderFetchError) throw new Error(orderFetchError.message)

  if (!order.sent) {
    const { data: items, error: fetchError } = await supabase
      .from("Order_items")
      .select("product_price_option, quantity")
      .eq("order_id", orderId)

    if (fetchError) throw new Error(fetchError.message)

    for (const item of items ?? []) {
      const { data: option, error: optError } = await supabase
        .from("Product_price_options")
        .select("stock")
        .eq("id", item.product_price_option)
        .single()

      if (optError) throw new Error(optError.message)

      await supabase
        .from("Product_price_options")
        .update({ stock: (option.stock ?? 0) + item.quantity })
        .eq("id", item.product_price_option)
    }
  }

  await supabase.from("Order_items").delete().eq("order_id", orderId)

  const { error } = await supabase.from("Orders").delete().eq("id", orderId)
  if (error) throw new Error(error.message)

  revalidatePath("/admin/narudzbe")
}
