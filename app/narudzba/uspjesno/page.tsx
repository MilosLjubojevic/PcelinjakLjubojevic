import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2, Phone } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { primaryPhone, site } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Narudžba je primljena",
  robots: { index: false, follow: false },
}

export default function OrderSuccessPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex min-h-[75vh] items-center bg-background pb-20 pt-32">
        <div className="container-site max-w-2xl text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-olive" aria-hidden />
          <h1 className="heading-lg mt-6 text-foreground">Hvala, narudžba je primljena!</h1>
          <p className="lead mx-auto mt-4 max-w-lg">
            Pripremamo vaš paket. {site.shipping.dispatch} Kada paket stigne, iznos plaćate kuriru
            gotovinom.
          </p>
          <p className="mt-3 text-muted-foreground">
            Ako trebate nešto promijeniti, nazovite nas na{" "}
            <a href={primaryPhone.href} className="font-semibold text-foreground underline underline-offset-4">
              {primaryPhone.display}
            </a>
            .
          </p>
          <p className="mt-8 font-hand text-3xl text-primary">{site.family}</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 font-semibold text-primary-foreground"
            >
              Nazad na početnu
            </Link>
            <Link
              href="/blog"
              className="inline-flex h-12 items-center justify-center rounded-full border border-border px-7 font-semibold text-foreground"
            >
              Pročitajte naše savjete
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
