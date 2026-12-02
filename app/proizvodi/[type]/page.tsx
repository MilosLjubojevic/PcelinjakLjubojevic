import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import {
  ArrowRight,
  CalendarClock,
  Droplets,
  Leaf,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Sprout,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ProductCard } from "@/components/product-card"
import { BreadcrumbJsonLd } from "@/components/seo"
import { PageHeader, type Crumb } from "@/components/page-header"
import { ContactCta } from "@/components/contact-cta"
import { FaqSection } from "@/components/faq-section"
import { buildBeekeeperFaq, buildGeneralFaq, buildShopFaq } from "@/lib/faq-data"
import { ogDefaults, returnPolicy, buildShippingDetails } from "@/lib/seo"
import { shippingFromText } from "@/lib/shipping"
import { getBeePrices, getShippingConfig } from "@/lib/supabase/public"
import { beePriceLabel, NO_BEE_PRICES, type BeePrices } from "@/lib/bee-prices"
import { parsePrice, type ProductWithOptions } from "@/lib/types/database"
import { BASE_URL } from "@/lib/constants"
import { primaryPhone, productCategories, site } from "@/lib/site-config"
import { cn } from "@/lib/utils"

type CategoryMeta = {
  title: string
  seoTitle: string
  seoDescription: string
  eyebrow: string
  intro: string
  heroImage: string
  heroAlt: string
  gridTitle: string
  features: { icon: LucideIcon; title: string; description: string }[]
  blog: { href: string; label: string }
}

const categoryMeta: Record<"med" | "polen", CategoryMeta> = {
  med: {
    title: "Domaći med",
    seoTitle: "Domaći med iz Semberije, Bijeljina",
    seoDescription:
      "Domaći med iz Semberije direktno od pčelara iz Donjeg Broca kod Bijeljine. Nefiltriran i nepasterizovan, dostava po BiH, plaćanje pouzećem.",
    eyebrow: "Med i proizvodi od meda",
    intro:
      "Med sa livada i šuma oko našeg pčelinjaka u Semberiji. Nefiltriran i nepasterizovan, onakav kakav izađe iz saća, pakovan u manjim serijama.",
    heroImage: "/images/pcelinjak/SlikaOtvorenogMedauRamu.jpg",
    heroAlt: "Ram sa otvorenim ćelijama punim meda",
    gridTitle: "Izaberite med i pakovanje",
    features: [
      {
        icon: Droplets,
        title: "Nefiltriran i nepasterizovan",
        description: "Med ne zagrijavamo i ne filtriramo. Ostaje onakav kakav ga pčele naprave.",
      },
      {
        icon: MapPin,
        title: "Sa našeg pčelinjaka",
        description: "Iz Donjeg Broca kod Bijeljine, bez preprodaje i dugih transportnih puteva.",
      },
      {
        icon: PackageCheck,
        title: "Manje serije",
        description: "Svaku seriju sami pakujemo i šaljemo, pa znamo šta je u svakoj tegli.",
      },
    ],
    blog: { href: "/blog/art-of-extracting-raw-honey", label: "Vrcanje sirovog meda: od košnice do tegle" },
  },
  polen: {
    title: "Polen, propolis i matična mliječ",
    seoTitle: "Polen, propolis i matična mliječ",
    seoDescription:
      "Domaći polen, propolis i matična mliječ sa Pčelinjaka Ljubojević kod Bijeljine. Bez dodataka, direktno od pčelara, uz dostavu po cijeloj BiH.",
    eyebrow: "Iz košnice",
    intro:
      "Ostali proizvodi iz naših košnica: cvjetni polen, propolis i matična mliječ. Sakupljamo ih i pripremamo sami, bez dodataka i konzervansa.",
    heroImage: "/images/pcelinjak/SlikaPolena.jpg",
    heroAlt: "Svježe sakupljen cvjetni polen sa pčelinjaka",
    gridTitle: "Šta trenutno nudimo",
    features: [
      {
        icon: Sprout,
        title: "Iz naših košnica",
        description: "Polen i propolis sakupljamo na istim pčelinjacima sa kojih je i naš med.",
      },
      {
        icon: Leaf,
        title: "Bez dodataka",
        description: "Bez aditiva, konzervansa i vještačkih dodataka.",
      },
      {
        icon: MessageCircle,
        title: "Savjet uz kupovinu",
        description: "Niste sigurni kako se čuva ili koristi? Pitajte nas, rado objašnjavamo.",
      },
    ],
    blog: { href: "/blog/vodic-za-pcelarstvo", label: "Vodič za pčelarstvo: oprema, sezona i zdravlje pčela" },
  },
}

const maticeMeta = {
  title: "Matice, rojevi i pčelinja društva",
  seoTitle: "Matice, rojevi i pčelinja društva",
  heroImage: "/images/pcelinjak/SlikaPcelinjakaUSumi.jpg",
  heroAlt: "Košnice pčelinjaka uz rub šume",
}

/** Meta description; a price that isn't set is left out (no number anywhere = Po dogovoru). */
function maticeDescription(p: BeePrices) {
  const matice = p.matice !== null ? `Pčelinje matice ${p.matice} KM` : "Pčelinje matice"
  const rojevi = p.rojevi !== null ? `rojevi na 5 ramova ${p.rojevi} KM` : "rojevi na 5 ramova"
  const onRequest = p.matice === null || p.rojevi === null ? " Cijene po dogovoru." : ""
  return `${matice}, ${rojevi} i društva na LR ramovima sa pčelinjaka kod Bijeljine.${onRequest} Lično preuzimanje u Donjem Brocu.`
}

const crumbsFor = (type: string, name: string): Crumb[] => [
  { name: "Početna", href: "/" },
  { name: "Proizvodi", href: "/#proizvodi" },
  { name, href: `/proizvodi/${type}` },
]

export function generateStaticParams() {
  return [{ type: "med" }, { type: "polen" }, { type: "matice" }]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>
}): Promise<Metadata> {
  const { type } = await params

  if (type === "matice") {
    const seoDescription = maticeDescription(await getBeePrices())
    return {
      title: maticeMeta.seoTitle,
      description: seoDescription,
      openGraph: {
        ...ogDefaults,
        title: maticeMeta.title,
        description: seoDescription,
        type: "website",
        url: "/proizvodi/matice",
        images: [{ url: maticeMeta.heroImage, alt: maticeMeta.heroAlt }],
      },
      alternates: { canonical: "/proizvodi/matice" },
    }
  }

  const meta = categoryMeta[type as keyof typeof categoryMeta]
  if (!meta) return {}

  return {
    title: meta.seoTitle,
    description: meta.seoDescription,
    openGraph: {
      ...ogDefaults,
      title: meta.title,
      description: meta.seoDescription,
      type: "website",
      url: `/proizvodi/${type}`,
      images: [{ url: meta.heroImage, alt: meta.heroAlt }],
    },
    alternates: { canonical: `/proizvodi/${type}` },
  }
}

const absoluteUrl = (src: string) => (src.startsWith("http") ? src : `${BASE_URL}${src}`)

/* ─────────────────────────────── Shared pieces ─────────────────────────────── */

function CategorySwitcher({ current }: { current: string }) {
  return (
    <nav aria-label="Kategorije proizvoda" className="mt-8 flex flex-wrap gap-2">
      {productCategories.map((c) => (
        <Link
          key={c.slug}
          href={c.href}
          aria-current={c.slug === current ? "page" : undefined}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            c.slug === current
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-foreground/75 hover:border-foreground/30 hover:text-foreground"
          )}
        >
          {c.short}
        </Link>
      ))}
    </nav>
  )
}

function DeliveryBar({ shippingText }: { shippingText: string }) {
  const items = [
    { icon: Truck, text: `Dostava ${shippingText} · širom BiH` },
    { icon: Wallet, text: "Plaćanje pouzećem" },
    { icon: CalendarClock, text: site.shipping.dispatch.replace(/\.$/, "") },
    { icon: MapPin, text: "Lično preuzimanje u Donjem Brocu" },
  ]
  return (
    <div className="border-y border-border bg-card">
      <ul className="container-site grid grid-cols-1 gap-x-8 gap-y-3 py-5 text-sm text-foreground/80 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5">
            <Icon className="h-4 w-4 shrink-0 text-olive" aria-hidden />
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}

function RelatedPost({ href, label }: { href: string; label: string }) {
  return (
    <section className="pb-4">
      <div className="container-site">
        <Link
          href={href}
          className="group flex flex-col gap-3 rounded-[1.25rem] border border-border bg-card p-6 transition-shadow hover:shadow-md hover:shadow-black/5 sm:flex-row sm:items-center sm:justify-between md:p-8"
        >
          <div>
            <p className="eyebrow eyebrow-plain">Iz našeg bloga</p>
            <p className="mt-2 font-serif text-2xl text-foreground">{label}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary">
            Pročitajte članak
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </Link>
      </div>
    </section>
  )
}

/* ─────────────────────────────── Matice page ─────────────────────────────── */

type BeeOffer = {
  id: string
  label: string
  title: string
  price: string
  priceNote?: string
  paragraphs: string[]
  facts: string[]
  images: { src: string; alt: string }[]
}

// Specs as published on the previous site. Matice and Rojevi prices come from the
// Bee_prices table (admin: /admin/cijene); a price that isn't set reads "Po dogovoru".
const buildBeeOffers = (prices: BeePrices): BeeOffer[] => [
  {
    id: "matice",
    label: "Matice",
    title: "Pčelinje matice",
    price: beePriceLabel(prices.matice),
    paragraphs: [
      "Matice odgajamo iz društava koja se kod nas pokažu kao najmirnija i najproduktivnija. Pri odabiru pazimo na mirnoću na saću, razvoj legla i prilagođenost našim klimatskim uslovima.",
    ],
    facts: ["Odgoj iz naših najboljih društava", "Prilagođene lokalnoj klimi"],
    images: [
      { src: "/images/pcelinjak/SlikaMaticeSaLeglom.jpg", alt: "Matica sa leglom na saću" },
      { src: "/images/pcelinjak/SlikaLeglaURamu.jpg", alt: "Ram sa ujednačenim leglom" },
    ],
  },
  {
    id: "rojevi",
    label: "Rojevi",
    title: "Rojevi na 5 ramova",
    price: beePriceLabel(prices.rojevi),
    paragraphs: [
      "Rojeve formiramo od jakih društava, sa mladom oplođenom maticom. Svaki roj ima 5 ramova: 3 rama sa leglom različite starosti i 2 rama sa hranom, kako bi se društvo sigurno primilo i brzo razvijalo.",
      "Za preuzimanje ponesite svoju košnicu ili transportnu opremu. Ako opremu kupite kod nas, roj ostaje u njoj i spreman je za dalji razvoj. Uz roj dobijate i naš savjet za useljavanje.",
    ],
    facts: ["Mlada oplođena matica", "3 rama legla + 2 rama hrane", "Savjet za useljavanje"],
    images: [
      { src: "/images/pcelinjak/SlikaPceleNaLetu.jpg", alt: "Pčele na letu ispred košnice" },
      { src: "/images/pcelinjak/SlikaPceleNaEvodiji.jpg", alt: "Pčele na cvjetovima evodije" },
    ],
  },
  {
    id: "drustva",
    label: "Društva",
    title: "Pčelinja društva na LR ramovima",
    price: "Po dogovoru",
    priceNote: "Na 10 i 20 ramova",
    paragraphs: [
      "Za pčelare koji žele razvijeno društvo spremno za sezonu. Svako društvo ima mladu oplođenu maticu, najmanje 4–5 ramova legla i dovoljno hrane.",
      "Društva redovno pregledamo, a prije prodaje još jednom detaljno provjerimo. Pri preuzimanju vam rado pokažemo društvo i objasnimo dalji rad s njim.",
    ],
    facts: ["10 ili 20 LR ramova", "Najmanje 4–5 ramova legla", "Pregled prije prodaje"],
    images: [
      { src: "/images/pcelinjak/SlikaPcelinjakaUSumi.jpg", alt: "Košnice u prirodnom okruženju uz šumu" },
      { src: "/images/pcelinjak/SlikaPcelinjakaZaRojeve.jpg", alt: "Dio pčelinjaka sa košnicama za rojeve" },
    ],
  },
]

function MaticePage({ prices }: { prices: BeePrices }) {
  const beeOffers = buildBeeOffers(prices)
  const crumbs = crumbsFor("matice", maticeMeta.title)
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: maticeMeta.title,
    itemListElement: beeOffers
      .filter((o) => /\d/.test(o.price))
      .map((o, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: o.title,
          description: o.paragraphs[0],
          image: absoluteUrl(o.images[0].src),
          brand: { "@type": "Brand", name: site.name },
          offers: {
            "@type": "Offer",
            price: String(parsePrice(o.price)),
            priceCurrency: "BAM",
            url: `${BASE_URL}/proizvodi/matice#${o.id}`,
            // Seasonal stock — no live availability, so we don't claim "InStock".
            availability: "https://schema.org/LimitedAvailability",
          },
        },
      })),
  }

  return (
    <>
      <BreadcrumbJsonLd items={crumbs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <SiteHeader />
      <main id="main">
        <PageHeader
          crumbs={crumbs}
          eyebrow="Za pčelare"
          title={maticeMeta.title}
          intro="Matice, rojevi i razvijena društva iz našeg pčelinjaka, za pčelare koji proširuju ili obnavljaju svoj pčelinjak. Ponuda je sezonska, a preuzimanje je lično u Donjem Brocu."
          image={{ src: maticeMeta.heroImage, alt: maticeMeta.heroAlt }}
        >
          <CategorySwitcher current="matice" />
        </PageHeader>

        {/* Price overview */}
        <section id="ponuda" className="scroll-mt-24 border-y border-border bg-card">
          <div className="container-site">
          <div className="grid gap-px border-x border-border bg-border sm:grid-cols-3">
            {beeOffers.map((o) => (
              <a key={o.id} href={`#${o.id}`} className="group bg-card px-2 py-7 sm:px-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{o.label}</p>
                <p className="mt-2 font-serif text-3xl text-foreground">{o.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {o.priceNote ?? (/\d/.test(o.price) ? (o.id === "matice" ? "po matici" : "po roju") : null)}
                </p>
              </a>
            ))}
          </div>
          </div>
        </section>

        <div className="container-site pt-10">
          <div className="flex flex-col gap-4 rounded-[1.25rem] bg-olive-soft p-6 text-olive md:flex-row md:items-center md:justify-between md:p-7">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <p className="text-[0.98rem] leading-relaxed">
                <strong className="font-semibold">Samo lično preuzimanje.</strong> Matice, rojeve i društva ne
                šaljemo poštom. Dostupnost zavisi od sezone, pa nas prije dolaska nazovite da se dogovorimo.
              </p>
            </div>
            <a
              href={primaryPhone.href}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-olive px-6 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4" aria-hidden />
              {primaryPhone.display}
            </a>
          </div>
        </div>

        {beeOffers.map((o, idx) => (
          <section key={o.id} id={o.id} className="scroll-mt-24 py-16 md:py-24">
            <div
              className={cn(
                "container-site grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16",
              )}
            >
              <div className={cn("lg:col-span-6", idx % 2 === 1 && "lg:order-2")}>
                <p className="eyebrow">{o.label}</p>
                <h2 className="heading-lg mt-5 text-foreground">{o.title}</h2>
                <div className="mt-6 space-y-4 text-[1.03rem] leading-[1.8] text-foreground/80">
                  {o.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {o.facts.map((f) => (
                    <li key={f} className="rounded-full bg-secondary px-3.5 py-1.5 text-sm text-foreground/80">{f}</li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <p className="font-serif text-3xl text-foreground">
                    {o.price}
                    {o.priceNote && <span className="ml-2 font-sans text-sm text-muted-foreground">{o.priceNote}</span>}
                  </p>
                  <a
                    href={primaryPhone.href}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Phone className="h-4 w-4" aria-hidden />
                    Provjerite dostupnost
                  </a>
                </div>
              </div>
              <div className={cn("grid grid-cols-2 gap-4 lg:col-span-6", idx % 2 === 1 && "lg:order-1")}>
                {o.images.map((img, i) => (
                  <div key={img.src} className={cn("relative aspect-[3/4] overflow-hidden rounded-[1.25rem]", i === 1 && "mt-10")}>
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}

        <FaqSection
          items={buildBeekeeperFaq(prices)}
          title="Pitanja pčelara"
          intro="Kratki odgovori o preuzimanju, sadržaju rojeva i dostupnosti."
          className="border-t border-border"
        />
        <RelatedPost href="/blog/spring-hive-inspections" label="Proljetni pregled košnica: šta provjeriti u pčelinjaku" />
        <ContactCta
          title="Dogovorimo preuzimanje"
          text="Javite nam koliko matica, rojeva ili društava vam treba i kada biste došli. Reći ćemo vam šta je dostupno u ovom dijelu sezone."
        />
      </main>
      <SiteFooter />
    </>
  )
}

/* ─────────────────────────────── Page ─────────────────────────────── */

export default async function ProductTypePage({
  params,
}: {
  params: Promise<{ type: string }>
}) {
  const { type } = await params

  if (type === "matice") return <MaticePage prices={await getBeePrices()} />

  const meta = categoryMeta[type as keyof typeof categoryMeta]
  if (!meta) notFound()

  const shippingConfig = await getShippingConfig()
  const shippingDetails = buildShippingDetails(Math.min(...shippingConfig.tiers.map((t) => t.price)))
  const supabase = await createClient()
  const { data: products } = await supabase
    .from("Products")
    .select("*, Product_price_options(*)")
    .ilike("type", type)
    .order("id")

  const typedProducts = (products as ProductWithOptions[]) ?? []
  const crumbs = crumbsFor(type, meta.title)

  const productListJsonLd =
    typedProducts.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: meta.title,
          itemListElement: typedProducts.map((product, index) => {
            const opts = product.Product_price_options ?? []
            const prices = opts.map((opt) => parsePrice(opt.price))
            return {
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "Product",
                name: product.product_name,
                description: product.desc || meta.intro,
                image: product.image ? absoluteUrl(product.image) : undefined,
                url: `${BASE_URL}/proizvodi/${type}#proizvod-${product.id}`,
                brand: { "@type": "Brand", name: site.name },
                itemCondition: "https://schema.org/NewCondition",
                offers:
                  opts.length === 0
                    ? undefined
                    : {
                        "@type": "AggregateOffer",
                        lowPrice: String(Math.min(...prices)),
                        highPrice: String(Math.max(...prices)),
                        priceCurrency: "BAM",
                        offerCount: opts.length,
                        offers: opts.map((opt) => ({
                          "@type": "Offer",
                          price: String(parsePrice(opt.price)),
                          priceCurrency: "BAM",
                          availability:
                            opt.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                          name: opt.size,
                          url: `${BASE_URL}/proizvodi/${type}#proizvod-${product.id}`,
                          seller: { "@id": `${BASE_URL}/#organization` },
                          shippingDetails,
                          hasMerchantReturnPolicy: returnPolicy,
                        })),
                      },
              },
            }
          }),
        }
      : null

  return (
    <>
      <BreadcrumbJsonLd items={crumbs} />
      {productListJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productListJsonLd) }} />
      )}
      <SiteHeader />
      <main id="main">
        <PageHeader
          crumbs={crumbs}
          eyebrow={meta.eyebrow}
          title={meta.title}
          intro={meta.intro}
          image={{ src: meta.heroImage, alt: meta.heroAlt }}
        >
          <CategorySwitcher current={type} />
        </PageHeader>

        <DeliveryBar shippingText={shippingFromText(shippingConfig)} />

        <section id="ponuda" className="scroll-mt-24 py-16 md:py-20">
          <div className="container-site">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="heading-md text-foreground">{meta.gridTitle}</h2>
              {typedProducts.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {typedProducts.length} {typedProducts.length % 10 === 1 && typedProducts.length % 100 !== 11 ? "proizvod" : "proizvoda"}
                </p>
              )}
            </div>

            {typedProducts.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {typedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-start gap-6 rounded-[1.25rem] border border-dashed border-border bg-card p-8 md:flex-row md:items-center md:justify-between md:p-10">
                <div className="max-w-xl">
                  <p className="font-serif text-2xl text-foreground">Proizvodi trenutno nisu u online prodaji</p>
                  <p className="mt-2 leading-relaxed text-muted-foreground">
                    Ponudu ove kategorije upravo osvježavamo. Nazovite nas ili pošaljite poruku i reći ćemo
                    vam šta je dostupno, pa narudžbu dogovaramo direktno.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href={primaryPhone.href}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
                  >
                    <Phone className="h-4 w-4" aria-hidden />
                    {primaryPhone.display}
                  </a>
                  <Link
                    href="/#kontakt"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-semibold text-foreground"
                  >
                    Pošaljite poruku
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="container-site">
            <ul className="grid gap-5 md:grid-cols-3">
              {meta.features.map(({ icon: Icon, title, description }) => (
                <li key={title} className="rounded-[1.25rem] bg-secondary/70 p-7">
                  <Icon className="h-6 w-6 text-primary" aria-hidden />
                  <h3 className="mt-5 font-serif text-xl text-foreground">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FaqSection
          // The shop subset leaves out the Matice/Rojevi answer, so no bee prices are needed.
          items={buildShopFaq(buildGeneralFaq(shippingConfig, NO_BEE_PRICES))}
          title="Dostava, plaćanje i povrat"
          intro="Sve što treba znati prije narudžbe."
          className="border-t border-border"
        />
        <RelatedPost href={meta.blog.href} label={meta.blog.label} />
        <ContactCta />
      </main>
      <SiteFooter />
    </>
  )
}
