import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { productCategories, primaryPhone, type ProductCategory } from "@/lib/site-config"
import { formatPrice, formatWeight, parsePrice, type ProductWithOptions } from "@/lib/types/database"
import { TrackedLink } from "@/components/tracked-link"
import { cn } from "@/lib/utils"

export function ProductsSection({ featured = [] }: { featured?: ProductWithOptions[] }) {
  const [honey, ...rest] = productCategories

  return (
    <section id="proizvodi" className="scroll-mt-24 bg-secondary/60 py-20 md:py-28">
      <div className="container-site">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">Naši proizvodi</p>
            <h2 className="heading-lg mt-5 text-foreground">Šta možete naručiti od nas</h2>
          </div>
          <p className="lead lg:col-span-5">
            Domaći med, polen, propolis i matična mliječ za vašu kuću, te matice, rojevi i društva
            za pčelare. Izaberite kategoriju da vidite cijene i pakovanja.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <CategoryCard category={honey} large className="lg:col-span-7 lg:row-span-2" />
          {rest.map((c) => (
            <CategoryCard key={c.slug} category={c} className="lg:col-span-5" />
          ))}
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          Tražite pčelinji vosak ili nešto što ne vidite u ponudi?{" "}
          <Link href="/#kontakt" className="font-medium text-foreground underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
            Pitajte nas
          </Link>{" "}
          ili nazovite{" "}
          <a href={primaryPhone.href} className="font-medium text-foreground underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
            {primaryPhone.short}
          </a>
          .
        </p>

        {featured.length > 0 && <FeaturedProducts products={featured} />}
      </div>
    </section>
  )
}

function CategoryCard({
  category,
  large,
  className,
}: {
  category: ProductCategory
  large?: boolean
  className?: string
}) {
  return (
    <TrackedLink
      href={category.href}
      event="select_content"
      params={{ content_type: "product_category", item_id: category.href, item_name: category.name }}
      className={cn(
        "group relative flex overflow-hidden rounded-[1.25rem] bg-card ring-1 ring-border transition-shadow hover:shadow-xl hover:shadow-black/5",
        large ? "flex-col" : "flex-col sm:flex-row",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          large ? "aspect-[4/3] lg:aspect-auto lg:flex-1" : "aspect-[4/3] sm:aspect-auto sm:w-[44%] sm:shrink-0"
        )}
      >
        <Image
          src={category.image}
          alt={category.imageAlt}
          fill
          sizes={large ? "(max-width: 1024px) 100vw, 55vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 20vw"}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
        />
        <span className="absolute left-4 top-4 rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
          {category.audience}
        </span>
      </div>

      <div className={cn("flex flex-col p-6", large ? "md:p-8" : "flex-1")}>
        <h3 className={cn("font-serif font-medium text-foreground", large ? "text-3xl" : "text-2xl")}>
          {category.name}
        </h3>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{category.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="U ovoj kategoriji">
          {category.includes.map((item) => (
            <li key={item} className="rounded-full bg-olive-soft px-3 py-1 text-xs font-medium text-olive">
              {item}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[0.95rem] font-semibold text-primary">
          {category.slug === "matice" ? "Cijene i dostupnost" : "Pogledajte cijene i pakovanja"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </TrackedLink>
  )
}

function FeaturedProducts({ products }: { products: ProductWithOptions[] }) {
  return (
    <div className="mt-16">
      <div className="flex items-end justify-between gap-4">
        <h3 className="heading-md text-foreground">Iz trenutne ponude</h3>
        <Link href="/proizvodi/med" className="hidden items-center gap-1.5 text-sm font-semibold text-primary sm:inline-flex">
          Sav med <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className={cn("mt-6 grid grid-cols-2 gap-4 md:gap-5", products.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
        {products.map((p) => {
          const options = p.Product_price_options ?? []
          const cheapest = options.length
            ? options.reduce((a, b) => (parsePrice(a.price) <= parsePrice(b.price) ? a : b))
            : null
          const inStock = options.some((o) => o.stock > 0)
          return (
            <Link
              key={p.id}
              href={`/proizvodi/${p.type.toLowerCase()}#proizvod-${p.id}`}
              className="group flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border transition-shadow hover:shadow-lg hover:shadow-black/5"
            >
              <div className="relative aspect-square overflow-hidden bg-muted">
                {p.image && (
                  <Image
                    src={p.image}
                    alt={p.alt || p.product_name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 22vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-serif text-lg leading-snug text-foreground">{p.product_name}</p>
                {cheapest ? (
                  <p className="mt-auto pt-3 text-sm text-muted-foreground">
                    od <span className="font-semibold text-foreground">{formatPrice(cheapest.price)}</span>{" "}
                    / {formatWeight(cheapest.size)}
                  </p>
                ) : (
                  <p className="mt-auto pt-3 text-sm text-muted-foreground">Po dogovoru</p>
                )}
                {!inStock && options.length > 0 && (
                  <p className="mt-1 text-xs font-medium text-destructive">Trenutno nema na stanju</p>
                )}
              </div>
            </Link>
          )
        })}
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground sm:hidden">
        <Phone className="h-4 w-4 text-primary" aria-hidden /> Narudžba telefonom: {primaryPhone.display}
      </p>
    </div>
  )
}
