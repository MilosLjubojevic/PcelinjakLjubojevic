"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, Phone, X, ArrowRight } from "lucide-react"
import { CartSheet } from "@/components/cart-sheet"
import { nav, primaryPhone, site, productCategories } from "@/lib/site-config"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Close the mobile menu on navigation and lock body scroll while it's open.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300",
        scrolled || open
          ? "border-b border-border/70 bg-background/92 shadow-[0_1px_0_0_rgb(0_0_0/0.02)] backdrop-blur-md"
          : "border-b border-transparent bg-background/70 backdrop-blur-sm"
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:shadow"
      >
        Preskoči na sadržaj
      </a>
      <div className="container-site flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/LogoPcele.png"
            alt=""
            width={40}
            height={40}
            className="rounded-full"
            priority
          />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[1.15rem] font-medium tracking-tight text-foreground">
              Pčelinjak Ljubojević
            </span>
            <span className="mt-1 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Donji Brodac · Bijeljina
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Glavna navigacija">
          {nav.slice(1).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3.5 py-2 text-[0.92rem] font-medium text-foreground/75 transition-colors hover:bg-secondary hover:text-foreground",
                link.href === "/blog" && pathname.startsWith("/blog") && "bg-secondary text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={primaryPhone.href}
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary xl:inline-flex"
          >
            <Phone className="h-4 w-4" aria-hidden />
            {primaryPhone.short}
          </a>
          <CartSheet />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Zatvori meni" : "Otvori meni"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border/70 bg-background lg:hidden"
      >
        <nav className="container-site flex flex-col py-6" aria-label="Mobilna navigacija">
          {nav.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-border/60 py-4 font-serif text-2xl text-foreground"
            >
              {link.label}
              <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </Link>
          ))}

          <p className="eyebrow eyebrow-plain mt-8">Kategorije</p>
          <div className="mt-3 grid gap-2">
            {productCategories.map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                onClick={() => setOpen(false)}
                className="rounded-lg bg-secondary px-4 py-3 text-[0.95rem] font-medium text-foreground"
              >
                {c.name}
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Pitanje ili narudžba telefonom?</p>
            <a
              href={primaryPhone.href}
              className="mt-2 inline-flex items-center gap-2 font-serif text-2xl text-foreground"
            >
              <Phone className="h-5 w-5 text-primary" aria-hidden />
              {primaryPhone.display}
            </a>
            <p className="mt-2 text-sm text-muted-foreground">{site.hours.short} · {site.address.street}</p>
          </div>
        </nav>
      </div>
    </header>
  )
}
