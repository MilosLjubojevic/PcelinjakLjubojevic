"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useCart } from "@/lib/cart-context"
import { formatPackages } from "@/lib/shipping"
import { trackEvent } from "@/lib/analytics"
import { parsePrice, formatWeight, formatKM } from "@/lib/types/database"
import { placeOrder } from "@/app/narudzba/actions"
import { TurnstileWidget } from "@/components/turnstile-widget"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2, Lock, Phone, Truck, Wallet } from "lucide-react"
import { primaryPhone, site } from "@/lib/site-config"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const checkoutSchema = z.object({
  name: z.string().min(2, "Upišite ime"),
  lastname: z.string().min(2, "Upišite prezime"),
  address: z.string().min(5, "Upišite ulicu i broj"),
  city: z.string().min(2, "Upišite grad ili mjesto"),
  phone: z.string().min(8, "Upišite broj telefona (najmanje 8 cifara)"),
  email: z.string().email("Unesite ispravnu e-mail adresu"),
})

type CheckoutForm = z.infer<typeof checkoutSchema>

export function CheckoutForm() {
  const router = useRouter()
  const { items, hydrated, totalPrice, shipping, clearCart } = useCart()
  const [submitting, setSubmitting] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
  })

  // Fire once the cart has loaded from localStorage (it's empty on first render).
  useEffect(() => {
    if (!hydrated || items.length === 0) return
    trackEvent("begin_checkout", {
      currency: "BAM",
      value: totalPrice + shipping.fee,
      items: items.map((item) => ({
        item_id: String(item.product.id),
        item_name: item.product.product_name,
        price: parsePrice(item.priceOption.price),
        quantity: item.quantity,
      })),
    })
  }, [hydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (data: CheckoutForm) => {
    if (items.length === 0) {
      toast.error("Korpa je prazna")
      return
    }

    setSubmitting(true)
    try {
      const { orderId } = await placeOrder({
        ...data,
        turnstileToken,
        items: items.map((item) => ({
          product_id: item.product.id,
          product_price_option: item.priceOption.id,
          quantity: item.quantity,
        })),
      })
      trackEvent("purchase", {
        transaction_id: String(orderId),
        value: totalPrice + shipping.fee,
        currency: "BAM",
        shipping: shipping.fee,
        items: items.map((item) => ({
          item_id: String(item.product.id),
          item_name: item.product.product_name,
          price: parsePrice(item.priceOption.price),
          quantity: item.quantity,
        })),
      })
      clearCart()
      router.push("/narudzba/uspjesno")
    } catch (err) {
      const message = err instanceof Error ? err.message : null
      toast.error(message ?? "Greška pri slanju narudžbe. Pokušajte ponovo.")
    } finally {
      setSubmitting(false)
    }
  }

  const field = (
    name: keyof CheckoutForm,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => {
    const error = errors[name]?.message
    const id = `checkout-${name}`
    return (
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
        </label>
        <input
          id={id}
          {...register(name)}
          {...props}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "h-12 w-full rounded-lg border bg-background px-4 text-[0.98rem] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
            error ? "border-destructive" : "border-input"
          )}
        />
        {error && (
          <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <main id="main" className="bg-background pb-20 pt-28 md:pt-32">
      <div className="container-site max-w-6xl">
        <Link
          href="/#proizvodi"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Nastavite kupovinu
        </Link>

        <h1 className="heading-lg text-foreground">Narudžba</h1>
        <p className="mt-2 text-muted-foreground">
          Upišite podatke za dostavu. Plaćate pouzećem kada vam kurir donese paket.
        </p>

        {!hydrated ? (
          <div className="mt-12 h-64 animate-pulse rounded-[1.25rem] bg-secondary" />
        ) : items.length === 0 ? (
          <div className="mt-12 rounded-[1.25rem] border border-dashed border-border bg-card p-10 text-center">
            <p className="font-serif text-2xl text-foreground">Vaša korpa je prazna</p>
            <p className="mt-2 text-muted-foreground">Dodajte proizvode u korpu, pa se vratite ovdje.</p>
            <Button className="mt-6 h-11 rounded-full px-6" asChild>
              <Link href="/#proizvodi">Pogledajte ponudu</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-8 rounded-[1.25rem] bg-card p-6 ring-1 ring-border sm:p-8"
              >
                <fieldset className="space-y-5">
                  <legend className="font-serif text-2xl text-foreground">1. Vaši podaci</legend>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {field("name", "Ime", { autoComplete: "given-name" })}
                    {field("lastname", "Prezime", { autoComplete: "family-name" })}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {field("phone", "Telefon", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "06X XXX XXX" })}
                    {field("email", "E-mail", { type: "email", autoComplete: "email", inputMode: "email", placeholder: "vas@email.com" })}
                  </div>
                  <p className="text-sm text-muted-foreground">Telefon je potreban kuriru za dostavu.</p>
                </fieldset>

                <fieldset className="space-y-5">
                  <legend className="font-serif text-2xl text-foreground">2. Adresa za dostavu</legend>
                  {field("address", "Ulica i broj", { autoComplete: "street-address" })}
                  {field("city", "Grad / mjesto", { autoComplete: "address-level2" })}
                </fieldset>

                <div className="rounded-xl bg-secondary/70 p-5 text-sm leading-relaxed text-foreground/80">
                  <p className="flex items-center gap-2 font-semibold text-foreground">
                    <Wallet className="h-4 w-4 text-primary" aria-hidden /> Plaćanje pouzećem
                  </p>
                  <p className="mt-1">
                    Ne plaćate ništa unaprijed. Iznos plaćate kuriru gotovinom pri preuzimanju paketa.
                  </p>
                </div>

                <TurnstileWidget onVerify={setTurnstileToken} />

                <div>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-12 w-full rounded-full bg-primary text-[0.98rem] font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {submitting
                      ? "Šaljemo narudžbu…"
                      : `Potvrdite narudžbu · ${formatKM(totalPrice + shipping.fee)}`}
                  </Button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" aria-hidden /> Podatke koristimo samo za ovu narudžbu.{" "}
                    <Link href="/politika-privatnosti" className="underline underline-offset-2">
                      Privatnost
                    </Link>
                  </p>
                </div>
              </form>
            </div>

            <aside className="lg:col-span-5">
              <div className="sticky top-28 space-y-5">
                <div className="rounded-[1.25rem] bg-card p-6 ring-1 ring-border sm:p-7">
                  <h2 className="font-serif text-2xl text-foreground">Vaša korpa</h2>
                  <ul className="mt-5 divide-y divide-border">
                    {items.map((item) => (
                      <li key={item.priceOption.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                        <div>
                          <p className="font-medium text-foreground">{item.product.product_name}</p>
                          <p className="text-muted-foreground">
                            {formatWeight(item.priceOption.size)} × {item.quantity}
                          </p>
                        </div>
                        <p className="font-medium tabular-nums text-foreground">
                          {formatKM(parsePrice(item.priceOption.price) * item.quantity)}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-3 space-y-2 border-t border-border pt-4 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <dt>Proizvodi</dt>
                      <dd className="tabular-nums">{formatKM(totalPrice)}</dd>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <dt>
                        Dostava ({site.shipping.courier}
                        {shipping.packages > 1 && `, ${formatPackages(shipping.packages)}`})
                      </dt>
                      <dd className="tabular-nums">
                        {shipping.free ? "Besplatna" : formatKM(shipping.fee)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-border pt-3">
                      <dt className="font-medium text-foreground">Ukupno za plaćanje</dt>
                      <dd className="font-serif text-2xl tabular-nums text-foreground">
                        {formatKM(totalPrice + shipping.fee)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-[1.25rem] bg-secondary/70 p-6 text-sm leading-relaxed text-foreground/80">
                  <p className="flex items-center gap-2 font-semibold text-foreground">
                    <Truck className="h-4 w-4 text-olive" aria-hidden /> Dostava
                  </p>
                  <p className="mt-1">
                    {site.shipping.dispatch} {site.shipping.transit}. Šaljemo u {site.shipping.area}.
                  </p>
                  <Link href="/uslovi-isporuke" className="mt-2 inline-block font-medium text-foreground underline underline-offset-4">
                    Uslovi isporuke i povrata
                  </Link>
                  <p className="mt-4 flex items-center gap-2">
                    <Phone className="h-4 w-4 text-olive" aria-hidden />
                    Pitanje? <a href={primaryPhone.href} className="font-semibold text-foreground">{primaryPhone.display}</a>
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
