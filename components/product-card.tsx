"use client"

import { useState, useCallback, useEffect } from "react"
import Image from "next/image"
import { useCart } from "@/lib/cart-context"
import { createClient } from "@/lib/supabase/client"
import { trackEvent } from "@/lib/analytics"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import {
  formatPrice,
  formatWeight,
  parsePrice,
  type ProductWithOptions,
  type ProductPriceOption,
} from "@/lib/types/database"
import { Button } from "@/components/ui/button"
import { Minus, Plus, ShoppingCart } from "lucide-react"
import { toast } from "sonner"

export function ProductCard({ product }: { product: ProductWithOptions }) {
  const { addItem } = useCart()
  const [options, setOptions] = useState(product.Product_price_options ?? [])
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    (options.find((o) => o.stock > 0) ?? options[0])?.id?.toString() ?? ""
  )
  const [quantity, setQuantity] = useState(1)
  const [imageLoaded, setImageLoaded] = useState(false)
  const handleImageLoad = useCallback(() => setImageLoaded(true), [])

  // Keep stock numbers live — another customer finishing checkout (or an
  // admin edit) should be reflected here without a page reload.
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`product-price-options-${product.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "Product_price_options",
          filter: `product_id=eq.${product.id}`,
        },
        (payload) => {
          setOptions((prev) => {
            if (payload.eventType === "DELETE") {
              const deletedId = (payload.old as { id?: number }).id
              return prev.filter((o) => o.id !== deletedId)
            }
            const updated = payload.new as ProductPriceOption
            const exists = prev.some((o) => o.id === updated.id)
            return exists
              ? prev.map((o) => (o.id === updated.id ? updated : o))
              : [...prev, updated]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [product.id])

  const selectedOption = options.find(
    (o) => o.id.toString() === selectedOptionId
  )

  const handleAdd = () => {
    if (!selectedOption) return
    addItem(product, selectedOption, quantity)
    const unitPrice = parseFloat(selectedOption.price) || 0
    trackEvent("add_to_cart", {
      currency: "BAM",
      value: unitPrice * quantity,
      items: [{
        item_id: String(product.id),
        item_name: product.product_name,
        price: unitPrice,
        quantity,
      }],
    })
    toast.success(`${product.product_name} (${formatWeight(selectedOption.size)}) je u korpi`)
    setQuantity(1)
  }

  const anyInStock = options.some((o) => o.stock > 0)

  return (
    <article
      id={`proizvod-${product.id}`}
      className="group flex scroll-mt-28 flex-col overflow-hidden rounded-[1.25rem] bg-card ring-1 ring-border transition-shadow hover:shadow-xl hover:shadow-black/5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {!imageLoaded && <div className="absolute inset-0 animate-pulse bg-secondary" />}
        {product.image && (
          <Image
            src={product.image}
            alt={product.alt || product.product_name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.03] ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            onLoad={handleImageLoad}
          />
        )}
        {options.length > 0 && !anyInStock && (
          <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-foreground">
            Trenutno rasprodano
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-2xl leading-snug text-foreground">{product.product_name}</h3>
        {product.desc && (
          <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{product.desc}</p>
        )}

        {options.length > 0 ? (
          <div className="mt-auto space-y-4 pt-6">
            {/* Size options as chips — every price visible at a glance */}
            <fieldset>
              <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Pakovanje
              </legend>
              <div className="flex flex-wrap gap-2">
                {options.map((opt) => {
                  const selected = opt.id.toString() === selectedOptionId
                  const out = opt.stock <= 0
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer flex-col rounded-xl border px-3.5 py-2 text-left transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                        selected
                          ? "border-primary bg-primary/[0.07]"
                          : "border-border hover:border-foreground/30"
                      } ${out ? "border-dashed bg-muted/40" : ""}`}
                    >
                      <input
                        type="radio"
                        name={`option-${product.id}`}
                        value={opt.id}
                        checked={selected}
                        onChange={() => setSelectedOptionId(opt.id.toString())}
                        className="sr-only"
                      />
                      <span className={`text-sm font-semibold ${out ? "text-muted-foreground line-through" : "text-foreground"}`}>{formatWeight(opt.size)}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatPrice(opt.price)}
                        {out && " · nema"}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {selectedOption && (
              <p
                className={`text-xs font-medium ${
                  selectedOption.stock <= 0
                    ? "text-destructive"
                    : selectedOption.stock <= 5
                      ? "text-primary"
                      : "text-olive"
                }`}
                aria-live="polite"
              >
                {selectedOption.stock <= 0
                  ? "Ovo pakovanje trenutno nemamo na stanju"
                  : selectedOption.stock <= 5
                    ? `Još samo ${selectedOption.stock} kom na stanju`
                    : "Na stanju"}
              </p>
            )}

            <div className="flex items-center gap-3">
              <div className="flex h-12 items-center rounded-full border border-border" role="group" aria-label="Količina">
                <button
                  type="button"
                  className="flex h-12 w-11 items-center justify-center rounded-l-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Smanji količinu"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="flex h-12 w-11 items-center justify-center rounded-r-full text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Povećaj količinu"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <Button
                onClick={handleAdd}
                disabled={!selectedOption || (selectedOption?.stock ?? 0) <= 0}
                className="h-12 flex-1 rounded-full bg-primary text-[0.95rem] font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {selectedOption
                  ? `Dodaj · ${formatPrice(String(parsePrice(selectedOption.price) * quantity))}`
                  : "Dodaj u korpu"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-auto pt-6">
            <p className="text-sm text-muted-foreground">Cijenu i dostupnost provjerite kod nas.</p>
            <Button
              className="mt-3 h-12 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              asChild
            >
              <a href="/#kontakt">Pitajte za ovaj proizvod</a>
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}
