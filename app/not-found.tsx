import type { Metadata } from "next"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { productCategories } from "@/lib/site-config"

export const metadata: Metadata = { title: "Stranica nije pronađena" }

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex min-h-[75vh] items-center bg-background pb-20 pt-32">
        <div className="container-site max-w-2xl text-center">
          <p className="font-hand text-4xl text-primary">Ups, ovdje nema meda.</p>
          <h1 className="heading-lg mt-4 text-foreground">Stranica nije pronađena</h1>
          <p className="lead mx-auto mt-4 max-w-md">
            Stranica koju tražite ne postoji ili je premještena. Možda vam pomogne nešto od ovoga:
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <Link href="/" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
              Početna
            </Link>
            {productCategories.map((c) => (
              <Link key={c.slug} href={c.href} className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground">
                {c.short}
              </Link>
            ))}
            <Link href="/blog" className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground">
              Savjeti
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
