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
  type ProductWithOptions,
  type ProductPriceOption,
} from "@/lib/types/database"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Minus, Plus, ShoppingCart } from "lucide-react"
import { toast } from "sonner"

export function ProductCard({ product }: { product: ProductWithOptions }) {
  const { addItem } = useCart()
  const [options, setOptions] = useState(product.Product_price_options ?? [])
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    options[0]?.id?.toString() ?? ""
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
    toast.success(`${product.product_name} dodan u korpu`)
    setQuantity(1)
  }

  return (
    <Card className="group flex flex-col overflow-hidden border-border bg-card transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 animate-pulse bg-accent" />
        )}
        <Image
          src={product.image}
          alt={product.alt || product.product_name}
          fill
          className={`object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          onLoad={handleImageLoad}
        />
      </div>
      <CardContent className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-xl font-bold text-card-foreground">
          {product.product_name}
        </h3>
        <p className="mt-2 flex-1 text-sm text-muted-foreground leading-relaxed">
          {product.desc}
        </p>

        {options.length > 0 && (
          <div className="mt-4 space-y-3">
            {/* Price option selector */}
            <Select
              value={selectedOptionId}
              onValueChange={setSelectedOptionId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Izaberite opciju" />
              </SelectTrigger>
              <SelectContent>
                {options.map((opt) => (
                  <SelectItem key={opt.id} value={opt.id.toString()}>
                    {formatWeight(opt.size)} — {formatPrice(opt.price)}
                    {opt.stock <= 0 && " (Nema na stanju)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedOption && (
              <p
                className={`text-xs font-medium ${
                  selectedOption.stock <= 0
                    ? "text-destructive"
                    : selectedOption.stock <= 5
                      ? "text-accent"
                      : "text-muted-foreground"
                }`}
              >
                {selectedOption.stock <= 0
                  ? "Nema na stanju"
                  : `Preostalo na stanju: ${selectedOption.stock} kom`}
              </p>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="w-8 text-center text-sm font-medium">
                {quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setQuantity((q) => q + 1)}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Add to cart */}
            <Button
              onClick={handleAdd}
              disabled={!selectedOption || (selectedOption?.stock ?? 0) <= 0}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Dodaj u Korpu
            </Button>
          </div>
        )}

        {options.length === 0 && (
          <Button
            className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90"
            asChild
          >
            <a href="/#contact">Kontaktirajte Nas</a>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
