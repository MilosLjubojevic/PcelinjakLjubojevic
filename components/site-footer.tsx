import Link from "next/link"
import Image from "next/image"
import { MapPin, Phone, Mail, Clock } from "lucide-react"
import { posts } from "@/lib/blog-data"
import { site, productCategories } from "@/lib/site-config"
import { MobileActionBar } from "@/components/mobile-action-bar"

const pages = [
  { label: "Naša priča", href: "/#nasa-prica" },
  { label: "Naš pčelinjak", href: "/#pcelinjak" },
  { label: "Kako naručiti", href: "/#kako-naruciti" },
  { label: "Savjeti i blog", href: "/blog" },
  { label: "Kontakt", href: "/#kontakt" },
]

export function SiteFooter() {
  const year = new Date().getFullYear()
  const latestPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)

  return (
    <>
      <footer className="bg-bark text-bark-foreground">
        <div className="container-site py-16 md:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Link href="/" className="inline-flex items-center gap-3">
                <span className="rounded-full bg-bark-foreground p-1"><Image src="/LogoPcele.png" alt="" width={40} height={40} className="rounded-full" /></span>
                <span className="font-serif text-2xl">{site.name}</span>
              </Link>
              <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-bark-foreground/70">
                Porodični pčelinjak iz Donjeg Broca kod Bijeljine. Domaći med i
                pčelinji proizvodi iz Semberije — direktno od pčelara.
              </p>
              <p className="mt-6 font-hand text-2xl text-honey">{site.family}</p>
            </div>

            <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
              <FooterColumn title="Proizvodi">
                {productCategories.map((c) => (
                  <FooterLink key={c.slug} href={c.href}>{c.name}</FooterLink>
                ))}
                <FooterLink href="/uslovi-isporuke">Dostava i plaćanje</FooterLink>
              </FooterColumn>

              <FooterColumn title="Pčelinjak">
                {pages.map((p) => (
                  <FooterLink key={p.href} href={p.href}>{p.label}</FooterLink>
                ))}
              </FooterColumn>

              <FooterColumn title="Iz bloga">
                {latestPosts.map((p) => (
                  <FooterLink key={p.slug} href={`/blog/${p.slug}`}>{p.title.split(/[:–—(]/)[0].trim()}</FooterLink>
                ))}
              </FooterColumn>
            </div>
          </div>

          <address className="mt-14 grid gap-6 border-t border-bark-foreground/15 pt-10 not-italic sm:grid-cols-2 lg:grid-cols-4">
            <FooterInfo icon={MapPin} label="Adresa">
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-honey">
                {site.address.street}, {site.address.postalCode} {site.address.city}
              </a>
            </FooterInfo>
            <FooterInfo icon={Phone} label="Telefon">
              {site.phones.map((p) => (
                <a key={p.href} href={p.href} className="block hover:text-honey">{p.display}</a>
              ))}
              <a href={site.viber.href} className="block hover:text-honey">Viber: {site.viber.display}</a>
            </FooterInfo>
            <FooterInfo icon={Mail} label="E-mail">
              <a href={`mailto:${site.email}`} className="break-all hover:text-honey">{site.email}</a>
            </FooterInfo>
            <FooterInfo icon={Clock} label="Radno vrijeme">
              <span className="block">{site.hours.weekend}</span>
              <span className="block">{site.hours.weekdays}</span>
            </FooterInfo>
          </address>

          <div className="mt-12 flex flex-col gap-4 border-t border-bark-foreground/15 pt-8 text-xs text-bark-foreground/70 md:flex-row md:items-center md:justify-between">
            <p>© {year} {site.name}, {site.address.village}, {site.address.city}.</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/politika-privatnosti" className="hover:text-bark-foreground">Politika privatnosti</Link>
              <Link href="/uslovi-isporuke" className="hover:text-bark-foreground">Uslovi isporuke i povrata</Link>
              <Link href="/login" className="hover:text-bark-foreground" rel="nofollow">Prijava</Link>
            </div>
          </div>
        </div>
      </footer>
      <MobileActionBar />
    </>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-honey">{title}</h2>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-[0.93rem] text-bark-foreground/75 transition-colors hover:text-bark-foreground">
        {children}
      </Link>
    </li>
  )
}

function FooterInfo({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-honey" />
      <div className="text-sm leading-relaxed text-bark-foreground/80">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-bark-foreground/70">{label}</p>
        {children}
      </div>
    </div>
  )
}
