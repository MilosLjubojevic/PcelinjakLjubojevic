export type Product = {
  id: number
  product_name: string
  desc: string
  image: string
  alt: string
  type: string // "med" | "polen" (matice are Lično preuzimanje, not DB products)
}

export type ProductPriceOption = {
  id: number
  product_id: number
  size: string
  price: string
  stock: number
}

export type ProductWithOptions = Product & {
  Product_price_options: ProductPriceOption[]
}

export type Order = {
  id: number
  created_at: string
  name: string
  lastname: string
  address: string
  city: string
  phone: string
  email: string
  /** Cijena dostave charged on this order (KM). Null only if the column predates the shipping migration. */
  shipping_cost: number | null
  sent: boolean
}

export type OrderItem = {
  id: number
  order_id: number
  product_id: number
  product_price_option: number
  quantity: number
  created_at: string
}

export type OrderWithItems = Order & {
  Order_items: (OrderItem & {
    Products: Product
    Product_price_options: ProductPriceOption
  })[]
}

export type AllowedEmail = {
  id: number
  email: string
  created_at: string
}

export type CartItem = {
  product: Product
  priceOption: ProductPriceOption
  quantity: number
}

function extractNumber(text: string): number {
  const num = text.replace(/[^0-9.,]/g, "").replace(",", ".")
  return parseFloat(num) || 0
}

export function parsePrice(priceText: string): number {
  return extractNumber(priceText)
}

/** Always renders as "<amount> KM", regardless of whether the stored text already includes a currency label. */
export function formatPrice(priceText: string): string {
  const amount = extractNumber(priceText)
  const formatted = Number.isInteger(amount) ? amount.toString() : amount.toFixed(2).replace(".", ",")
  return `${formatted} KM`
}

/** Always renders as "<amount> kg" — weight unit is hardcoded, admins only enter the number. */
export function formatWeight(sizeText: string): string {
  const amount = extractNumber(sizeText)
  // 0.5 → "0,5", 0.45 → "0,45" (local decimal comma, no trailing zeros)
  const formatted = Number.isInteger(amount)
    ? amount.toString()
    : parseFloat(amount.toFixed(2)).toString().replace(".", ",")
  return `${formatted} kg`
}

/** Numeric total → "44,00 KM" (used for cart and checkout sums). */
export function formatKM(amount: number): string {
  return `${amount.toFixed(2).replace(".", ",")} KM`
}
