import type { Metadata } from "next"
import { BASE_URL } from "@/lib/constants"
import { site } from "@/lib/site-config"

/**
 * Next.js replaces (does not merge) a page's `openGraph` object with the
 * layout's, so every page spreads these defaults to keep site name, locale
 * and the fallback share image.
 */
export const ogDefaults = {
  siteName: site.name,
  locale: "sr_BA",
  type: "website",
  images: [
    {
      url: "/images/HeaderBeeyard.jpg",
      width: 1200,
      height: 630,
      alt: "Košnice Pčelinjaka Ljubojević u Donjem Brocu kod Bijeljine",
    },
  ],
} satisfies NonNullable<Metadata["openGraph"]>

/** Organization-level return policy, as stated on /uslovi-isporuke. */
export const returnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: site.address.countryCode,
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: site.policy.returnDays,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnShippingFees",
  url: `${BASE_URL}/uslovi-isporuke`,
}

/** Shipping terms for Offer.shippingDetails (Brza pošta Srpske, BiH only). */
export const buildShippingDetails = (lowestRate: number) => ({
  "@type": "OfferShippingDetails",
  // Rate depends on weight; structured data advertises the lowest razred.
  shippingRate: { "@type": "MonetaryAmount", value: lowestRate, currency: "BAM" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: site.address.countryCode },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    // Orders ship once a week, then 1–3 working days in transit.
    handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 6, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: site.policy.transitDaysMin, maxValue: site.policy.transitDaysMax, unitCode: "DAY" },
  },
})

/** Build a FAQPage JSON-LD object from question/answer pairs. */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  }
}

/** "Q? Answer…" strings (blog FAQ format) → pairs. Items without a "?" are skipped. */
export function parseFaqStrings(items: string[]) {
  return items
    .filter((s) => s.includes("?"))
    .map((s) => {
      const i = s.indexOf("?")
      return {
        question: s.slice(0, i + 1).trim(),
        // Strip [text](url) markdown links for plain-text schema answers.
        answer: s.slice(i + 1).trim().replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
      }
    })
}
