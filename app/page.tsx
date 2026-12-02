import type { Metadata } from "next"
import { BASE_URL } from "@/lib/constants"
import { site } from "@/lib/site-config"
import { getBeePrices, getFeaturedProducts, getShippingConfig } from "@/lib/supabase/public"
import { ogDefaults, returnPolicy } from "@/lib/seo"
import { buildGeneralFaq } from "@/lib/faq-data"
import { productCategories } from "@/lib/site-config"
import { FaqSection } from "@/components/faq-section"
import { SiteHeader } from "@/components/site-header"
import { HeroSection } from "@/components/hero-section"
import { HeritageStrip } from "@/components/heritage-strip"
import { AboutSection } from "@/components/about-section"
import { ProductsSection } from "@/components/products-section"
import { ProcessSection } from "@/components/process-section"
import { BeeYardSection } from "@/components/bee-yard-section"
import { WhyUsSection } from "@/components/why-us-section"
import { OrderingSection } from "@/components/ordering-section"
import { BlogSection } from "@/components/blog-section"
import { ContactSection } from "@/components/contact-section"
import { SiteFooter } from "@/components/site-footer"

// Product teaser is read from Supabase; refresh it every 5 minutes.
export const revalidate = 300

export const metadata: Metadata = {
  title: { absolute: "Domaći med Bijeljina — Pčelinjak Ljubojević, Donji Brodac" },
  description:
    "Porodični pčelinjak iz Donjeg Broca kod Bijeljine. Domaći med iz Semberije, polen i propolis uz dostavu po BiH i plaćanje pouzećem. Matice i rojevi.",
  alternates: { canonical: "/" },
  openGraph: {
    ...ogDefaults,
    title: "Pčelinjak Ljubojević — domaći med iz Semberije",
    description:
      "Med, polen, propolis i matična mliječ direktno od porodice Ljubojević iz Donjeg Broca kod Bijeljine.",
    url: "/",
  },
}

function LocalBusinessJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${BASE_URL}/#business`,
        name: site.name,
        description:
          "Porodični pčelinjak iz Donjeg Broca kod Bijeljine. Prodaja domaćeg meda, polena, propolisa, matične mliječi, pčelinjih matica, rojeva i društava.",
        url: `${BASE_URL}`,
        telephone: site.phones.map((p) => p.href.replace("tel:", "")),
        email: site.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: site.address.street,
          addressLocality: site.address.city,
          addressRegion: site.address.region,
          postalCode: site.address.postalCode,
          addressCountry: site.address.countryCode,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: site.geo.latitude,
          longitude: site.geo.longitude,
        },
        hasMap: site.mapsUrl,
        areaServed: { "@type": "Country", name: "Bosna i Hercegovina" },
        knowsAbout: ["pčelarstvo", "domaći med", "polen", "propolis", "matična mliječ", "pčelinje matice", "rojevi", "pčelinja društva"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Proizvodi Pčelinjaka Ljubojević",
          itemListElement: productCategories.map((c) => ({
            "@type": "OfferCatalog",
            name: c.name,
            description: c.description,
            url: `${BASE_URL}${c.href}`,
          })),
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Saturday", "Sunday"],
            opens: "10:00",
            closes: "16:00",
          },
        ],
        paymentAccepted: "Gotovina (pouzeće)",
        currenciesAccepted: "BAM",
        image: `${BASE_URL}/images/HeaderBeeyard.jpg`,
        logo: `${BASE_URL}/LogoPcele.png`,
        parentOrganization: { "@id": `${BASE_URL}/#organization` },
        sameAs: [site.mapsUrl],
      },
      {
        "@type": "Organization",
        "@id": `${BASE_URL}/#organization`,
        name: "Pčelinjak Ljubojević",
        url: `${BASE_URL}`,
        logo: {
          "@type": "ImageObject",
          url: `${BASE_URL}/LogoPcele.png`,
          width: 200,
          height: 200,
        },
        hasMerchantReturnPolicy: returnPolicy,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: site.phones[0].href.replace("tel:", ""),
          contactType: "sales",
          availableLanguage: ["sr", "bs", "hr"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        url: `${BASE_URL}`,
        name: "Pčelinjak Ljubojević",
        publisher: {
          "@id": `${BASE_URL}/#organization`,
        },
        inLanguage: "sr",
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export default async function Home() {
  const [featured, shippingConfig, beePrices] = await Promise.all([
    getFeaturedProducts(4),
    getShippingConfig(),
    getBeePrices(),
  ])

  return (
    <>
      <LocalBusinessJsonLd />
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <HeritageStrip />
        <AboutSection />
        <ProductsSection featured={featured} />
        <ProcessSection />
        <OrderingSection />
        <WhyUsSection />
        <BeeYardSection />
        <BlogSection />
        <FaqSection items={buildGeneralFaq(shippingConfig, beePrices)} className="border-y border-border bg-card" />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}
