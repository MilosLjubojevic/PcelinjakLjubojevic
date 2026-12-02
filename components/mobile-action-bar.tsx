"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircle, Phone, ShoppingBag } from "lucide-react"
import { primaryPhone, site } from "@/lib/site-config"

/**
 * Sticky call / browse actions on small screens. Hidden on checkout so it
 * never competes with the order button.
 */
export function MobileActionBar() {
  const pathname = usePathname()
  if (pathname.startsWith("/narudzba") || pathname.startsWith("/admin") || pathname === "/login") {
    return null
  }

  const productsHref = pathname.startsWith("/proizvodi") ? "#ponuda" : "/#proizvodi"

  return (
    <>
      {/* Spacer so the bar never covers the end of the footer */}
      <div className="h-[4.5rem] bg-bark md:hidden" aria-hidden />
      <nav aria-label="Brze akcije" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={primaryPhone.href}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-card text-sm font-semibold text-foreground"
          >
            <Phone className="h-4 w-4 text-primary" aria-hidden />
            Pozovite
          </a>
          <a
            href={site.viber.href}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-card text-sm font-semibold text-foreground"
          >
            <MessageCircle className="h-4 w-4 text-[#7360f2]" aria-hidden />
            Viber
          </a>
          <Link
            href={productsHref}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            Ponuda
          </Link>
        </div>
      </nav>
    </>
  )
}
