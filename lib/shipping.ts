/**
 * Cijena dostave (shipping fee) rules. Pure functions, shared by the cart
 * (preview), the server action that places the order (authoritative) and the
 * public copy. See GLOSSARY.md for the terms.
 */

/** One Težinski razred: inclusive upper limit in kg and its price in KM. */
export type ShippingTier = { max_kg: number; price: number }

export type ShippingConfig = {
  /** Exactly three, sorted by max_kg ascending. */
  tiers: ShippingTier[]
  /** Product subtotal (KM) from which delivery is free; null = Besplatna dostava off. */
  freeShippingMin: number | null
}

export type ShippingQuote = {
  /** Cijena dostave in KM. */
  fee: number
  /** Number of Paketi the order needs (0 for an empty cart). */
  packages: number
  /** True when Besplatna dostava made the fee zero. */
  free: boolean
}

/** Used until the owner has run supabase/shipping.sql, or if the tables can't be read. */
export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  tiers: [
    { max_kg: 10, price: 13 },
    { max_kg: 20, price: 20 },
    { max_kg: 31.5, price: 30 },
  ],
  freeShippingMin: null,
}

const toGrams = (kg: number) => Math.round(kg * 1000)
const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * Each full Paket of the top razred's limit costs the top price; whatever is
 * left over is one more Paket priced by the first razred it fits in.
 * Weights are compared in whole grams so 0.1 + 0.2 style float noise can't
 * push an order over a boundary.
 */
export function calculateShipping(
  weightKg: number,
  productsSubtotal: number,
  config: ShippingConfig
): ShippingQuote {
  const grams = toGrams(weightKg)
  if (grams <= 0) return { fee: 0, packages: 0, free: false }

  const tiers = [...config.tiers].sort((a, b) => a.max_kg - b.max_kg)
  const top = tiers[tiers.length - 1]
  const topGrams = toGrams(top.max_kg)

  const fullPackages = Math.ceil(grams / topGrams) - 1
  const remainder = grams - fullPackages * topGrams
  const tier = tiers.find((t) => remainder <= toGrams(t.max_kg)) ?? top

  const packages = fullPackages + 1
  const normalFee = fullPackages * top.price + tier.price

  const free = config.freeShippingMin !== null && productsSubtotal >= config.freeShippingMin
  return { fee: free ? 0 : round2(normalFee), packages, free }
}

/** "paket" / "paketa" with the right count for the cart line, e.g. "2 paketa". */
export function formatPackages(n: number): string {
  return `${n} ${n === 1 ? "paket" : "paketa"}`
}

const kmText = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")} KM`
const kgText = (n: number) => `${Number.isInteger(n) ? n : String(n).replace(".", ",")} kg`

/** Lowest razred price, for short mentions: "od 13 KM". */
export function shippingFromText(config: ShippingConfig): string {
  const min = Math.min(...config.tiers.map((t) => t.price))
  return `od ${kmText(min)}`
}

/** One line per razred: "do 10 kg: 13 KM", "10–20 kg: 20 KM", "20–31,5 kg: 30 KM". */
export function shippingTierLines(config: ShippingConfig): string[] {
  const tiers = [...config.tiers].sort((a, b) => a.max_kg - b.max_kg)
  return tiers.map((t, i) => {
    const range = i === 0 ? `do ${kgText(t.max_kg)}` : `${kgText(tiers[i - 1].max_kg).replace(" kg", "")}–${kgText(t.max_kg)}`
    return `${range}: ${kmText(t.price)}`
  })
}

/** Sentence for FAQ/llms: tiers + the rule for heavier orders. */
export function shippingSummary(config: ShippingConfig): string {
  const tiers = [...config.tiers].sort((a, b) => a.max_kg - b.max_kg)
  const top = tiers[tiers.length - 1]
  const free =
    config.freeShippingMin !== null
      ? ` Narudžbe od ${kmText(config.freeShippingMin)} (cijena proizvoda) imaju besplatnu dostavu.`
      : ""
  return `Cijena dostave zavisi od težine narudžbe: ${shippingTierLines(config).join(", ")}. Za narudžbe teže od ${kgText(top.max_kg)} naplaćuje se dodatni paket po istim cijenama.${free}`
}

/** Turns raw Shipping_tiers / Shipping_settings rows into a config; falls back to defaults if incomplete. */
export function parseShippingConfig(
  tierRows: { max_kg: unknown; price: unknown }[] | null | undefined,
  settingsRow: { free_shipping_min: unknown } | null | undefined
): ShippingConfig {
  const tiers = (tierRows ?? [])
    .map((r) => ({ max_kg: Number(r.max_kg), price: Number(r.price) }))
    .filter((t) => Number.isFinite(t.max_kg) && t.max_kg > 0 && Number.isFinite(t.price) && t.price >= 0)
    .sort((a, b) => a.max_kg - b.max_kg)
  if (tiers.length !== 3) return DEFAULT_SHIPPING_CONFIG
  const min = settingsRow?.free_shipping_min == null ? null : Number(settingsRow.free_shipping_min)
  return { tiers, freeShippingMin: min !== null && Number.isFinite(min) && min > 0 ? min : null }
}
