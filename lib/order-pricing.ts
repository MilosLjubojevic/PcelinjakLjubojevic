import type { SupabaseClient } from "@supabase/supabase-js"
import { calculateShipping, parseShippingConfig } from "@/lib/shipping"
import { parsePrice } from "@/lib/types/database"

type OrderLine = { product_id: number; product_price_option: number; quantity: number }

/**
 * Cijena dostave for an order, decided from the database, never from the browser:
 * weight and prices come from the stored price options, the Težinski razredi from Shipping_tiers.
 * Throws if the shipping tables can't be read, so a customer is never charged a guessed fee.
 */
export async function priceOrder(supabase: SupabaseClient, items: OrderLine[]): Promise<{ shippingCost: number }> {
  const optionIds = [...new Set(items.map((i) => i.product_price_option))]
  const productIds = [...new Set(items.map((i) => i.product_id))]
  const [optionsRes, productsRes, tiersRes, settingsRes] = await Promise.all([
    supabase.from("Product_price_options").select("id, product_id, size, price").in("id", optionIds),
    supabase.from("Products").select("id, type").in("id", productIds),
    supabase.from("Shipping_tiers").select("max_kg, price"),
    supabase.from("Shipping_settings").select("free_shipping_min").eq("id", 1).maybeSingle(),
  ])
  if (optionsRes.error) throw new Error(optionsRes.error.message)
  if (productsRes.error) throw new Error(productsRes.error.message)
  if (tiersRes.error || settingsRes.error || (tiersRes.data ?? []).length !== 3) {
    console.error("[Order] Shipping tables unreadable or incomplete:", tiersRes.error ?? settingsRes.error)
    throw new Error("Cijenu dostave trenutno nije moguće izračunati. Pokušajte ponovo ili nas nazovite.")
  }

  // Only med and polen are ordered and delivered; matice, rojevi and društva are Lično preuzimanje.
  const typeById = new Map((productsRes.data ?? []).map((p) => [p.id as number, p.type as string]))
  const optionsById = new Map((optionsRes.data ?? []).map((o) => [o.id as number, o]))
  let weightKg = 0
  let subtotal = 0
  for (const item of items) {
    const option = optionsById.get(item.product_price_option)
    if (!option || option.product_id !== item.product_id) {
      throw new Error("Neispravni podaci o narudžbi.")
    }
    const type = typeById.get(item.product_id)
    if (type !== "med" && type !== "polen") {
      throw new Error("Ovaj proizvod se ne može naručiti dostavom. Nazovite nas za lično preuzimanje.")
    }
    const unitKg = parsePrice(String(option.size))
    if (!(unitKg > 0)) {
      // No readable weight would silently mean free delivery; refuse instead.
      console.error("[Order] Price option without a readable weight:", option.id)
      throw new Error("Cijenu dostave trenutno nije moguće izračunati. Pokušajte ponovo ili nas nazovite.")
    }
    weightKg += unitKg * item.quantity
    subtotal += parsePrice(String(option.price)) * item.quantity
  }
  // Cents-accurate, so float noise can't miss the Besplatna dostava threshold.
  subtotal = Math.round(subtotal * 100) / 100

  const config = parseShippingConfig(tiersRes.data, settingsRes.data)
  return { shippingCost: calculateShipping(weightKg, subtotal, config).fee }
}
