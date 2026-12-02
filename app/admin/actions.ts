"use server"

import { z } from "zod"
import { requireAdmin } from "@/lib/supabase/admin-guard"
import { revalidatePath } from "next/cache"

/**
 * Shipping prices and bee prices show up in the cart (root layout), the Matice page,
 * the homepage FAQ and llms.txt, so any change to them refreshes all of those.
 */
function revalidatePublicOffer() {
  revalidatePath("/", "layout")
  revalidatePath("/proizvodi/matice")
  revalidatePath("/llms.txt")
  revalidatePath("/llms-full.txt")
}

const priceOptionSchema = z.object({
  id: z.number().int().positive().optional(),
  size: z.coerce.number().positive("Težina ne može biti 0").transform(String),
  price: z.coerce.number().positive("Cijena mora biti veća od 0").transform(String),
  stock: z.number().int().min(0, "Zaliha ne može biti negativna"),
})

const productSchema = z.object({
  product_name: z.string().trim().min(1, "Naziv je obavezan"),
  desc: z.string().trim(),
  image: z.string().trim(),
  alt: z.string().trim(),
  // Matice, rojevi i društva se ne naručuju (Lično preuzimanje), pa nisu proizvodi u bazi.
  type: z.enum(["med", "polen"], { message: "Tip proizvoda mora biti med ili polen." }),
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
  if (data.priceOptions.some((o) => o.stock === 0)) {
    throw new Error("Zaliha ne može biti 0 pri dodavanju novog proizvoda.")
  }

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

const shippingSchema = z
  .object({
    tiers: z
      .array(
        z.object({
          id: z.number().int().min(1).max(3),
          max_kg: z.coerce
            .number()
            .positive("Granica težine mora biti veća od 0")
            .max(9999, "Granica težine ne može biti veća od 9999 kg")
            .transform((n) => Math.round(n * 100) / 100),
          price: z.coerce
            .number()
            .min(0, "Cijena ne može biti negativna")
            .max(999999, "Cijena ne može biti veća od 999999 KM")
            .transform((n) => Math.round(n * 100) / 100),
        })
      )
      .length(3),
    // Empty / 0 means Besplatna dostava is off.
    freeShippingMin: z.coerce
      .number()
      .min(0, "Iznos ne može biti negativan")
      .max(999999, "Iznos ne može biti veći od 999999 KM")
      .nullable(),
  })
  .refine((d) => new Set(d.tiers.map((t) => t.id)).size === 3, {
    message: "Neispravni podaci o dostavi: razredi moraju biti tačno tri (1, 2 i 3).",
  })
  .refine(
    (d) => {
      const sorted = [...d.tiers].sort((a, b) => a.id - b.id)
      return sorted.every((t, i) => i === 0 || t.max_kg > sorted[i - 1].max_kg)
    },
    { message: "Granice težine moraju rasti: svaki razred mora imati veću granicu od prethodnog." }
  )

export async function saveShippingSettings(input: unknown) {
  const supabase = await requireAdmin()
  const parsed = shippingSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Neispravni podaci o dostavi.")
  }
  const { tiers, freeShippingMin } = parsed.data

  // All three Težinski razredi go in ONE statement, so they are saved together or not
  // at all. They are written first: the input is already validated, and a failure there
  // must not leave a changed Besplatna dostava amount behind.
  const { error: tiersError } = await supabase
    .from("Shipping_tiers")
    .upsert(tiers.map((t) => ({ id: t.id, max_kg: t.max_kg, price: t.price })))
  if (tiersError) throw new Error(tiersError.message)

  const { error: settingsError } = await supabase
    .from("Shipping_settings")
    .upsert({ id: 1, free_shipping_min: freeShippingMin && freeShippingMin > 0 ? freeShippingMin : null })
  if (settingsError) throw new Error(settingsError.message)

  revalidatePublicOffer()
}

// Cijena roja / Cijena matice. Empty = not set = "Po dogovoru" on the public site.
const beePriceField = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : v),
  z
    .number({ message: "Upišite cijenu u cijelim KM, ili ostavite prazno za Po dogovoru." })
    .int("Cijena mora biti cijeli broj KM.")
    .min(1, "Cijena mora biti najmanje 1 KM. Za Po dogovoru ostavite polje prazno.")
    .max(9999, "Cijena ne može biti veća od 9999 KM.")
    .nullable()
)

const beePricesSchema = z.object({ matice: beePriceField, rojevi: beePriceField })

export async function saveBeePrices(input: unknown) {
  const supabase = await requireAdmin()
  const parsed = beePricesSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Neispravne cijene.")
  }
  const { matice, rojevi } = parsed.data

  const { error } = await supabase.from("Bee_prices").upsert([
    { id: "matice", price: matice },
    { id: "rojevi", price: rojevi },
  ])
  if (error) throw new Error(error.message)

  revalidatePublicOffer()
}
