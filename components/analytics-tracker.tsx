"use client"

import { useEffect, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { trackEvent } from "@/lib/analytics"

const SCROLL_THRESHOLDS = [25, 50, 75, 90, 100]

export function AnalyticsTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isFirstRender = useRef(true)

  useEffect(() => {
    // The initial pageview is already sent by gtag's own config call.
    // Only report page_view here for subsequent client-side navigations.
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const url = searchParams.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname
    trackEvent("page_view", { page_path: url })
  }, [pathname, searchParams])

  useEffect(() => {
    const reached = new Set<number>()

    function onScroll() {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      if (scrollable <= 0) return
      const percent = (window.scrollY / scrollable) * 100

      for (const threshold of SCROLL_THRESHOLDS) {
        if (percent >= threshold && !reached.has(threshold)) {
          reached.add(threshold)
          trackEvent("scroll_depth", { percent_scrolled: threshold, page_path: pathname })
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [pathname])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as HTMLElement)?.closest("a")
      if (!link) return
      const href = link.getAttribute("href")
      if (!href) return

      if (href.startsWith("http") && !href.startsWith(window.location.origin)) {
        trackEvent("click_outbound", { link_url: href, link_text: link.textContent?.trim() })
      } else if (href.startsWith("tel:")) {
        trackEvent("click_phone", { phone_number: href.replace("tel:", "") })
      } else if (href.startsWith("viber:")) {
        trackEvent("click_viber", { link_url: href })
      } else if (href.startsWith("mailto:")) {
        trackEvent("click_email", { email_address: href.replace("mailto:", "") })
      }
    }

    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  return null
}
