import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin, Phone } from "lucide-react"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { primaryPhone, site } from "@/lib/site-config"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-[4.5rem]">
      <div className="container-site grid items-center gap-10 pb-14 pt-8 md:pt-12 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-12 lg:gap-12 lg:pb-16">
        <div className="fade-up lg:col-span-6 xl:col-span-5">
          <p className="eyebrow">Porodični pčelinjak · {site.address.region}</p>
          <h1 className="heading-xl mt-6 text-foreground">
            Domaći med iz Semberije,{" "}
            <em className="font-serif font-normal italic text-primary">direktno od pčelara.</em>
          </h1>
          <p className="lead mt-6 max-w-xl">
            Mi smo porodica Ljubojević. Već {site.yearsOfTradition} godina čuvamo pčele u Donjem
            Brocu kod Bijeljine. Med, polen i propolis sa našeg pčelinjaka šaljemo vam na kućnu
            adresu, a plaćate kada paket stigne.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/#proizvodi"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-[0.95rem] font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Pogledajte ponudu
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link
              href="/#nasa-prica"
              className="inline-flex h-12 items-center justify-center rounded-full border border-foreground/15 px-7 text-[0.95rem] font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-card"
            >
              Upoznajte nas
            </Link>
          </div>

          <a
            href={primaryPhone.href}
            className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Phone className="h-4 w-4 text-primary" aria-hidden />
            Radije telefonom? <span className="font-semibold text-foreground">{primaryPhone.display}</span>
          </a>
        </div>

        <div className="fade-up-delay relative lg:col-span-6 xl:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] sm:aspect-[16/11] lg:aspect-[5/4.4]">
            <Image
              src="/images/HeaderBeeyard.jpg"
              alt="Košnice Pčelinjaka Ljubojević na livadi u Donjem Brocu kod Bijeljine"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
            />
          </div>

          <a
            href={site.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-fit items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-foreground/25"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive-soft text-olive">
              <MapPin className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-sm leading-tight">
              <span className="block font-semibold text-foreground">{site.address.street}, {site.address.city}</span>
              <span className="block text-muted-foreground">Posjete: {site.hours.short.toLowerCase()} · otvori mapu</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
