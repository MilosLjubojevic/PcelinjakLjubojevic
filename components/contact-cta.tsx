import Link from "next/link"
import { ArrowRight, MessageCircle, Phone } from "lucide-react"
import { primaryPhone, site } from "@/lib/site-config"

/** Closing call-to-action band used on inner pages. */
export function ContactCta({
  title = "Niste sigurni šta da izaberete?",
  text = "Nazovite nas ili pošaljite poruku. Rado ćemo vam preporučiti med, reći šta je trenutno dostupno i dogovoriti dostavu ili dolazak.",
}: {
  title?: string
  text?: string
}) {
  return (
    <section className="py-16 md:py-20">
      <div className="container-site">
        <div className="grid gap-8 overflow-hidden rounded-[1.5rem] bg-bark px-7 py-10 text-bark-foreground md:grid-cols-12 md:items-center md:px-12 md:py-14">
          <div className="md:col-span-7">
            <p className="font-hand text-2xl text-honey">{site.family}</p>
            <h2 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">{title}</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-bark-foreground/70">{text}</p>
          </div>
          <div className="flex flex-col gap-3 md:col-span-5 md:items-end">
            <a
              href={primaryPhone.href}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-honey px-7 font-semibold text-bark transition-colors hover:bg-honey/90"
            >
              <Phone className="h-4 w-4" aria-hidden />
              {primaryPhone.display}
            </a>
            <a
              href={site.viber.href}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-bark-foreground/25 px-7 font-semibold transition-colors hover:bg-bark-foreground/10"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Viber: {site.viber.display}
            </a>
            <Link
              href="/#kontakt"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-bark-foreground/25 px-7 font-semibold transition-colors hover:bg-bark-foreground/10"
            >
              Pošaljite poruku
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <p className="text-sm text-bark-foreground/55">{site.hours.weekend}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
