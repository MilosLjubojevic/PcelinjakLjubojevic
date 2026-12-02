import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { NO_BEE_PRICES, parseBeePrices, type BeePrices } from "@/lib/bee-prices"
import type { ProductWithOptions } from "@/lib/types/database"
import {
  DEFAULT_SHIPPING_CONFIG,
  parseShippingConfig,
  type ShippingConfig,
} from "@/lib/shipping"

/**
 * Cookie-less Supabase client for public, read-only data (product catalog).
 * Unlike lib/supabase/server.ts it doesn't touch cookies, so pages that use it
 * can stay statically rendered and be revalidated on an interval.
 */
function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Težinski razredi + Besplatna dostava setting. Never throws; falls back to the defaults. */
export async function getShippingConfig(): Promise<ShippingConfig> {
  try {
    const supabase = createPublicClient()
    if (!supabase) return DEFAULT_SHIPPING_CONFIG
    const [tiers, settings] = await Promise.all([
      supabase.from("Shipping_tiers").select("max_kg, price").order("max_kg"),
      supabase.from("Shipping_settings").select("free_shipping_min").eq("id", 1).maybeSingle(),
    ])
    if (tiers.error) return DEFAULT_SHIPPING_CONFIG
    return parseShippingConfig(tiers.data, settings.data)
  } catch {
    return DEFAULT_SHIPPING_CONFIG
  }
}

/** Cijena roja / Cijena matice. Never throws; anything unreadable is "not set" (Po dogovoru). */
export async function getBeePrices(): Promise<BeePrices> {
  try {
    const supabase = createPublicClient()
    if (!supabase) return NO_BEE_PRICES
    const { data, error } = await supabase.from("Bee_prices").select("id, price")
    if (error) return NO_BEE_PRICES
    return parseBeePrices(data)
  } catch {
    return NO_BEE_PRICES
  }
}

/** Products (with price options) for the homepage teaser. Never throws. */
export async function getFeaturedProducts(limit = 4): Promise<ProductWithOptions[]> {
  try {
    const supabase = createPublicClient()
    if (!supabase) return []
    const { data, error } = await supabase
      .from("Products")
      .select("*, Product_price_options(*)")
      // Same case-insensitive match the category pages use.
      .or("type.ilike.med,type.ilike.polen")
      .order("id")
      .limit(limit * 3)
    if (error || !data) return []
    const products = data as ProductWithOptions[]
    // Prefer products that can actually be bought right now.
    const available = products.filter((p) =>
      (p.Product_price_options ?? []).some((o) => o.stock > 0)
    )
    return (available.length ? available : products).slice(0, limit)
  } catch {
    return []
  }
}

/** All products of the given categories with price options (for llms.txt). Never throws. */
export async function getProductsByTypes(types: string[]): Promise<ProductWithOptions[]> {
  try {
    const supabase = createPublicClient()
    if (!supabase) return []
    const { data, error } = await supabase
      .from("Products")
      .select("*, Product_price_options(*)")
      .or(types.map((t) => `type.ilike.${t}`).join(","))
      .order("id")
    if (error || !data) return []
    return data as ProductWithOptions[]
  } catch {
    return []
  }
}
