import { ChevronDown } from "lucide-react"
import type { Faq } from "@/lib/faq-data"
import { faqJsonLd } from "@/lib/seo"
import { cn } from "@/lib/utils"

/**
 * Accordion of questions + matching FAQPage structured data.
 * Answers stay in the HTML when collapsed (<details>), so crawlers and AI
 * assistants can read them.
 */
export function FaqSection({
  items,
  id = "pitanja",
  eyebrow = "Česta pitanja",
  title = "Odgovori na ono što nas najčešće pitate",
  intro,
  className,
}: {
  items: Faq[]
  id?: string
  eyebrow?: string
  title?: string
  intro?: string
  className?: string
}) {
  return (
    <section id={id} aria-labelledby={`${id}-naslov`} className={cn("scroll-mt-24 py-20 md:py-24", className)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(items)) }} />
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={`${id}-naslov`} className="heading-lg mt-5 text-foreground">{title}</h2>
          {intro && <p className="lead mt-5">{intro}</p>}
        </div>
        <div className="divide-y divide-border border-y border-border lg:col-span-8">
          {items.map((f) => (
            <details key={f.question} className="group">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                <h3 className="font-serif text-xl leading-snug text-foreground">{f.question}</h3>
                <ChevronDown
                  className="mt-1.5 h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
