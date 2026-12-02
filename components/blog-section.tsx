import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { posts } from "@/lib/blog-data"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { formatPostDate } from "@/lib/format"

export function BlogSection() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))
  const [featured, ...others] = sorted

  return (
    <section id="savjeti" className="scroll-mt-24 py-20 md:py-28">
      <div className="container-site">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Savjeti iz pčelinjaka</p>
            <h2 className="heading-lg mt-5 text-foreground">Ono što smo naučili uz pčele</h2>
          </div>
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 text-[0.95rem] font-semibold text-primary"
          >
            Svi članci
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Link href={`/blog/${featured.slug}`} className="group lg:col-span-7">
            <article>
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem]">
                <Image
                  src={featured.heroImage}
                  alt={featured.heroAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  style={featured.heroObjectPosition ? { objectPosition: featured.heroObjectPosition } : undefined}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                />
              </div>
              <PostMeta category={featured.category} date={featured.date} className="mt-6" />
              <h3 className="mt-3 font-serif text-3xl leading-tight text-foreground transition-colors group-hover:text-primary md:text-[2.1rem]">
                {featured.title}
              </h3>
              <p className="mt-3 line-clamp-3 max-w-2xl leading-relaxed text-muted-foreground">{featured.excerpt}</p>
            </article>
          </Link>

          <ul className="divide-y divide-border border-y border-border lg:col-span-5">
            {others.slice(0, 4).map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} className="group grid grid-cols-[5.5rem_1fr] items-center gap-5 py-5">
                  <div className="relative aspect-square overflow-hidden rounded-lg">
                    <Image
                      src={post.heroImage}
                      alt=""
                      fill
                      sizes="88px"
                      className="object-cover"
                      style={post.heroObjectPosition ? { objectPosition: post.heroObjectPosition } : undefined}
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                    />
                  </div>
                  <div>
                    <PostMeta category={post.category} date={post.date} />
                    <h3 className="mt-1.5 font-serif text-lg leading-snug text-foreground transition-colors group-hover:text-primary">
                      {post.title}
                    </h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function PostMeta({
  category,
  date,
  className = "",
}: {
  category: string
  date: string
  className?: string
}) {
  return (
    <p className={`flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] ${className}`}>
      <span className="text-olive">{category}</span>
      <span className="h-1 w-1 rounded-full bg-border" aria-hidden />
      <time dateTime={date} className="text-muted-foreground">{formatPostDate(date)}</time>
    </p>
  )
}
