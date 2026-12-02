import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { BLUR_DATA_URL } from "@/lib/image-utils"

export type Crumb = { name: string; href: string }

/** Visible breadcrumb trail (pair with <BreadcrumbJsonLd /> for SEO). */
export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Putanja" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="text-foreground/80">{item.name}</span>
              ) : (
                <>
                  <Link href={item.href} className="transition-colors hover:text-foreground">{item.name}</Link>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Shared top-of-page header for inner pages: crumbs, title, intro, optional image. */
export function PageHeader({
  crumbs,
  eyebrow,
  title,
  intro,
  image,
  children,
}: {
  crumbs: Crumb[]
  eyebrow?: string
  title: string
  intro?: string
  image?: { src: string; alt: string }
  children?: React.ReactNode
}) {
  return (
    <section className="pt-[4.5rem]">
      <div className="container-site grid gap-10 pb-12 pt-8 md:pt-10 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pb-16">
        <div className={image ? "lg:col-span-6" : "lg:col-span-9"}>
          <Breadcrumbs items={crumbs} />
          {eyebrow && <p className="eyebrow mt-8">{eyebrow}</p>}
          <h1 className="heading-xl mt-5 text-foreground !text-[clamp(2.3rem,5vw,4rem)]">{title}</h1>
          {intro && <p className="lead mt-5 max-w-xl">{intro}</p>}
          {children}
        </div>
        {image && (
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem]">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
