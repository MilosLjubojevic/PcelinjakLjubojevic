"use server"

import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { verifyTurnstile } from "@/lib/turnstile"
import { priceOrder } from "@/lib/order-pricing"

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  lastname: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(30),
  email: z.string().trim().email().max(200),
  turnstileToken: z.string().optional(),
  items: z
    .array(
      z.object({
        product_id: z.number().int().positive(),
        product_price_option: z.number().int().positive(),
        quantity: z.number().int().positive().max(500),
      })
    )
    .min(1)
    .max(100),
})

export async function placeOrder(orderData: unknown) {
  const parsed = orderSchema.safeParse(orderData)
  if (!parsed.success) {
    throw new Error("Neispravni podaci o narudžbi.")
  }
  const data = parsed.data

  const captchaOk = await verifyTurnstile(data.turnstileToken)
  if (!captchaOk) {
    throw new Error("Verifikacija nije uspjela. Pokušajte ponovo.")
  }

  const supabase = await createClient()

  const { shippingCost } = await priceOrder(supabase, data.items)

  const { data: order, error: orderError } = await supabase
    .from("Orders")
    .insert({
      name: data.name,
      lastname: data.lastname,
      address: data.address,
      city: data.city,
      phone: data.phone,
      email: data.email,
      shipping_cost: shippingCost,
      sent: false,
    })
    .select()
    .single()

  if (orderError) throw new Error(orderError.message)

  const { error: itemsError } = await supabase.from("Order_items").insert(
    data.items.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_price_option: item.product_price_option,
      quantity: item.quantity,
    }))
  )

  if (itemsError) throw new Error(itemsError.message)

  for (const item of data.items) {
    const { error: stockError } = await supabase.rpc("decrement_stock", {
      option_id: item.product_price_option,
      amount: item.quantity,
    })
    if (stockError) throw new Error(stockError.message)
  }

  return { orderId: order.id }
}
