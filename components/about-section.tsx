import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { site } from "@/lib/site-config"

/** "Naša priča" — the family introducing itself. */
export function AboutSection() {
  return (
    <section id="nasa-prica" className="scroll-mt-24 py-20 md:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] w-[82%] overflow-hidden rounded-[1.25rem]">
            <Image
              src="/images/pcelinjak/SlikaRojaNaGrani.jpg"
              alt="Roj pčela na grani u blizini našeg pčelinjaka"
              fill
              sizes="(max-width: 1024px) 80vw, 40vw"
              className="object-cover"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
            />
          </div>
          <div className="absolute bottom-0 right-0 aspect-square w-[46%] overflow-hidden rounded-[1.25rem] border-[6px] border-background shadow-xl shadow-black/10 translate-y-8">
            <Image
              src="/images/pcelinjak/SlikaRamaSaMedom.jpg"
              alt="Ram pun zrelog meda izvađen iz košnice"
              fill
              sizes="(max-width: 1024px) 45vw, 22vw"
              className="object-cover"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
            />
          </div>
        </div>

        <div className="flex flex-col justify-center lg:col-span-6 lg:pl-4">
          <p className="eyebrow">Naša priča</p>
          <h2 className="heading-lg mt-5 text-foreground">
            Pčele su dio naše porodice već {site.yearsOfTradition} godina
          </h2>

          <div className="mt-7 space-y-5 text-[1.05rem] leading-[1.8] text-foreground/80">
            <p>
              Sve je počelo sa nekoliko košnica. Znanje o pčelama prenosilo se u našoj porodici
              s koljena na koljeno, a s njim i navika da se pčelama posveti vrijeme koje traže.
            </p>
            <p>
              Danas brinemo o više od 200 pčelinjih društava na dva pčelinjaka, na ravnici
              Semberije. Pratimo pašu, redovno pregledamo društva i brinemo o zdravlju pčela
              tokom cijele godine, od proljetnog pregleda do prezimljavanja.
            </p>
            <p>
              Sve što prodajemo potiče sa naših pčelinjaka i prodajemo ga sami, bez posrednika.
              Kada naručite od nas, znate ko je brinuo o pčelama i ko je napunio teglu. I uvijek
              nas možete nazvati i pitati.
            </p>
          </div>

          <p className="mt-8 font-hand text-3xl text-primary">{site.family}</p>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <Link
              href="/#pcelinjak"
              className="group inline-flex items-center gap-2 text-[0.95rem] font-semibold text-foreground underline decoration-primary/40 decoration-2 underline-offset-[6px] transition-colors hover:decoration-primary"
            >
              Pogledajte naš pčelinjak
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 text-[0.95rem] font-semibold text-foreground/70 transition-colors hover:text-foreground"
            >
              Naši savjeti o pčelarstvu
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
