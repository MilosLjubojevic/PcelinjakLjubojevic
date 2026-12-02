import Link from "next/link"
import { ArrowRight, Phone, Star } from "lucide-react"
import { primaryPhone, reviews, site } from "@/lib/site-config"
import { shippingFromText } from "@/lib/shipping"
import { getShippingConfig } from "@/lib/supabase/public"

const steps = [
  {
    title: "Izaberite proizvode",
    text: "Odaberite pakovanje i dodajte ga u korpu. Cijene su prikazane uz svaki proizvod.",
  },
  {
    title: "Unesite adresu",
    text: "Ime, adresa i telefon, bez registracije i bez lozinki. Treba vam minut.",
  },
  {
    title: "Platite pri preuzimanju",
    text: "Paket šaljemo Brzom poštom Srpske. Plaćate kuriru gotovinom kada stigne.",
  },
]

export async function OrderingSection() {
  const shippingConfig = await getShippingConfig()
  return (
    <section id="kako-naruciti" className="scroll-mt-24 bg-secondary/60 py-20 md:py-24">
      <div className="container-site">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">Kako naručiti</p>
            <h2 className="heading-lg mt-5 text-foreground">Naručivanje je jednostavno</h2>
          </div>
          <p className="lead lg:col-span-5">
            Online, telefonom ili lično na pčelinjaku. Kako god vam je lakše.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-[1.25rem] bg-card p-7 ring-1 ring-border">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-serif text-lg text-primary-foreground">
                {i + 1}
              </span>
              <h3 className="mt-6 font-serif text-2xl text-foreground">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>

        <dl className="mt-8 grid gap-px overflow-hidden rounded-[1.25rem] bg-border ring-1 ring-border sm:grid-cols-2 lg:grid-cols-4">
          <Fact label="Dostava" value={`${shippingFromText(shippingConfig)}, zavisi od težine`} />
          <Fact label="Plaćanje" value="Pouzećem, gotovinom" />
          <Fact label="Šaljemo u" value={site.shipping.area} />
          <Fact label="Lično preuzimanje" value={`${site.address.street}, uz dogovor`} />
        </dl>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {site.shipping.dispatch} {site.shipping.transit}.{" "}
            <Link href="/uslovi-isporuke" className="font-medium text-foreground underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
              Uslovi isporuke i povrata
            </Link>
          </p>
          <a href={primaryPhone.href} className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <Phone className="h-4 w-4 text-primary" aria-hidden />
            Narudžba telefonom: {primaryPhone.display}
          </a>
        </div>

        <Reviews />
      </div>
    </section>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-6 py-5">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className="mt-1.5 font-medium text-foreground">{value}</dd>
    </div>
  )
}

/**
 * Shows genuine reviews from lib/site-config.ts when there are any.
 * Until then it points visitors to the public Google Maps listing — no
 * invented testimonials.
 */
function Reviews() {
  if (reviews.length > 0) {
    return (
      <div className="mt-16">
        <h3 className="heading-md text-foreground">Iskustva naših kupaca</h3>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.quote} className="rounded-[1.25rem] bg-card p-7 ring-1 ring-border">
              <blockquote className="font-serif text-lg leading-relaxed text-foreground">„{r.quote}“</blockquote>
              <p className="mt-4 text-sm text-muted-foreground">
                {r.author} · {r.source}
              </p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="mt-16 flex flex-col gap-5 rounded-[1.25rem] border border-dashed border-primary/30 bg-card/60 p-7 md:flex-row md:items-center md:justify-between">
      <div className="flex items-start gap-4">
        <Star className="mt-1 h-5 w-5 shrink-0 text-honey" aria-hidden />
        <div>
          <p className="font-serif text-xl text-foreground">Kupovali ste kod nas?</p>
          <p className="mt-1 text-muted-foreground">
            Pročitajte utiske drugih kupaca ili ostavite svoj na našem Google profilu.
          </p>
        </div>
      </div>
      <a
        href={site.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-2 text-[0.95rem] font-semibold text-primary"
      >
        Utisci na Google mapama <ArrowRight className="h-4 w-4" aria-hidden />
      </a>
    </div>
  )
}
