/**
 * Cijena roja / Cijena matice: the display prices of the pickup-only offers.
 * `null` means the price is not set, which the site shows as "Po dogovoru"
 * (see GLOSSARY.md). Pure helpers, shared by the public pages, llms.txt and admin.
 */

export type BeePrices = {
  matice: number | null
  rojevi: number | null
}

/** Nothing set: every price reads "Po dogovoru". Used when the DB can't be read. */
export const NO_BEE_PRICES: BeePrices = { matice: null, rojevi: null }

export const BEE_PRICE_MAX = 9999

const valid = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= BEE_PRICE_MAX

/** Rows of the Bee_prices table → BeePrices. Anything missing or invalid becomes null. */
export function parseBeePrices(
  rows: { id: string; price: number | null }[] | null | undefined
): BeePrices {
  const find = (id: string) => rows?.find((r) => r.id === id)?.price
  const matice = find("matice")
  const rojevi = find("rojevi")
  return {
    matice: valid(matice) ? matice : null,
    rojevi: valid(rojevi) ? rojevi : null,
  }
}

/** "80 KM", or "Po dogovoru" when the price is not set. */
export const beePriceLabel = (price: number | null) =>
  price === null ? "Po dogovoru" : `${price} KM`

/** Same, but lower-case "po dogovoru" for use inside a sentence. */
export const beePriceInline = (price: number | null) =>
  price === null ? "po dogovoru" : `${price} KM`
