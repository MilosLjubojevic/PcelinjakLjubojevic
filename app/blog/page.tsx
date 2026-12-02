import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { posts } from "@/lib/blog-data"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { BASE_URL } from "@/lib/constants"
import { site } from "@/lib/site-config"
import { ogDefaults } from "@/lib/seo"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { BreadcrumbJsonLd } from "@/components/seo"
import { Breadcrumbs } from "@/components/page-header"
import { PostMeta } from "@/components/blog-section"
import { ContactCta } from "@/components/contact-cta"

export const metadata: Metadata = {
  title: "Savjeti o pčelarstvu i medu",
  description:
    "Praktični savjeti sa Pčelinjaka Ljubojević iz Semberije: vrcanje meda, proljetni pregled košnica, prezimljavanje pčela, oprašivanje i vodič za početnike.",
  alternates: { canonical: "/blog" },
  openGraph: {
    ...ogDefaults,
    title: "Savjeti o pčelarstvu i medu — Pčelinjak Ljubojević",
    description: "Iskustva i savjeti iz našeg pčelinjaka u Donjem Brocu kod Bijeljine.",
    url: "/blog",
  },
}

const crumbs = [
  { name: "Početna", href: "/" },
  { name: "Savjeti", href: "/blog" },
]

export default function BlogIndexPage() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))
  const [featured, ...rest] = sorted

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `Savjeti — ${site.name}`,
    url: `${BASE_URL}/blog`,
    inLanguage: "sr",
    publisher: { "@id": `${BASE_URL}/#organization` },
    blogPost: sorted.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${BASE_URL}/blog/${p.slug}`,
      datePublished: p.date,
      image: `${BASE_URL}${p.heroImage}`,
    })),
  }

  return (
    <>
      <BreadcrumbJsonLd items={crumbs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }} />
      <SiteHeader />
      <main id="main">
        <section className="pt-[4.5rem]">
          <div className="container-site pb-10 pt-8 md:pt-10">
            <Breadcrumbs items={crumbs} />
            <p className="eyebrow mt-8">Savjeti iz pčelinjaka</p>
            <h1 className="heading-xl mt-5 max-w-3xl text-foreground !text-[clamp(2.3rem,5vw,4rem)]">
              Ono što smo naučili uz pčele
            </h1>
            <p className="lead mt-5 max-w-2xl">
              Pišemo o onome što radimo svake sezone: pregledima, vrcanju, prezimljavanju i brizi o
              pčelama na ravnici Semberije. Za pčelare početnike i sve koje zanima kako nastaje med.
            </p>
          </div>
        </section>

        <section className="pb-16 md:pb-24">
          <div className="container-site">
            <Link href={`/blog/${featured.slug}`} className="group grid gap-8 border-y border-border py-10 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem] lg:col-span-7">
                <Image
                  src={featured.heroImage}
                  alt={featured.heroAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  style={featured.heroObjectPosition ? { objectPosition: featured.heroObjectPosition } : undefined}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                />
              </div>
              <div className="lg:col-span-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-primary">Najnovije</p>
                <PostMeta category={featured.category} date={featured.date} />
                <h2 className="mt-3 font-serif text-3xl leading-tight text-foreground transition-colors group-hover:text-primary md:text-4xl">
                  {featured.title}
                </h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">{featured.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">
                  Pročitajte članak <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </div>
            </Link>

            <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className="group block">
                    <article>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem]">
                        <Image
                          src={post.heroImage}
                          alt={post.heroAlt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          style={post.heroObjectPosition ? { objectPosition: post.heroObjectPosition } : undefined}
                          placeholder="blur"
                          blurDataURL={BLUR_DATA_URL}
                        />
                      </div>
                      <PostMeta category={post.category} date={post.date} className="mt-5" />
                      <h2 className="mt-2 font-serif text-2xl leading-snug text-foreground transition-colors group-hover:text-primary">
                        {post.title}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-muted-foreground">{post.excerpt}</p>
                    </article>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ContactCta
          title="Imate pitanje o pčelama?"
          text="Ako vas zanima nešto što nismo opisali, ili trebate matice i rojeve za svoj pčelinjak, javite nam se."
        />
      </main>
      <SiteFooter />
    </>
  )
}
