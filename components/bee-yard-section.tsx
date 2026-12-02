import Image from "next/image";
import { MapPin, ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site-config";
import { BLUR_DATA_URL } from "@/lib/image-utils";

const images = [
  {
    src: "/images/pcelinjak/SlikaRamaSaMedom.jpg",
    alt: "Pčelinji ram pun zrelog meda spreman za vrcanje",
    desktopSpan: "md:col-span-2 md:row-span-2",
    mobileSpan: "col-span-2 aspect-[4/3]",
    sizes: "(max-width: 768px) 100vw, 50vw",
  },
  {
    src: "/images/pcelinjak/SlikaPceleNaLetu.jpg",
    alt: "Medonosne pčele na letu ispred košnice",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/SlikaMedaUKanti.jpeg",
    alt: "Svježe izvrcan med u posudi",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/SlikaPceleNaEvodiji.jpg",
    alt: "Pčele na cvjetovima evodije",
    desktopSpan: "md:col-span-2 md:row-span-2",
    mobileSpan: "col-span-2 aspect-[4/3]",
    sizes: "(max-width: 768px) 100vw, 50vw",
  },
  {
    src: "/images/pcelinjak/SlikaZatvorenogMedaURamu.jpg",
    alt: "Poklopljene ćelije pune meda u saću",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/SlikaMaticeSaLeglom.jpg",
    alt: "Pčelinja matica sa zdravim leglom na ramu",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/SlikaOtvorenogMedauRamu.jpg",
    alt: "Otvorene ćelije sa medom u pčelinjem ramu",
    desktopSpan: "md:col-span-2 md:row-span-2",
    mobileSpan: "col-span-2 aspect-[4/3]",
    sizes: "(max-width: 768px) 100vw, 50vw",
  },
  {
    src: "/images/pcelinjak/SlikaLeglaURamu.jpg",
    alt: "Ram sa zdravim pčelinjim leglom",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/SlikaPolena.jpg",
    alt: "Cvjetni polen koji su pčele donijele u košnicu",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/SlikaPcelinjakaUSumi.jpg",
    alt: "Košnice Pčelinjaka Ljubojević uz šumu",
    desktopSpan: "md:col-span-2",
    mobileSpan: "col-span-2 aspect-[16/9]",
    sizes: "(max-width: 768px) 100vw, 50vw",
  },
  {
    src: "/images/pcelinjak/SlikaRegistracijePcelinjaka.jpg",
    alt: "Tabla sa oznakom registrovanog pčelinjaka",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
  {
    src: "/images/pcelinjak/PcelaNaPolenu.jpg",
    alt: "Pčela sakuplja polen na cvijetu",
    desktopSpan: "",
    mobileSpan: "aspect-[4/3]",
    sizes: "(max-width: 768px) 50vw, 25vw",
  },
];

export function BeeYardSection() {
  return (
    <section id="pcelinjak" className="scroll-mt-24 border-y border-border bg-card py-20 md:py-28">
      <div className="container-site">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">Naš pčelinjak</p>
            <h2 className="heading-lg mt-5 text-foreground">Ovdje nastaje naš med</h2>
          </div>
          <div className="lg:col-span-5">
            <p className="lead">
              Pregledi društava, matice i leglo, ramovi puni meda, polen i paša oko pčelinjaka.
              Sve fotografije su sa naših pčelinjaka.
            </p>
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-olive-soft px-4 py-2 text-sm font-medium text-olive transition-colors hover:bg-olive-soft/70"
            >
              <MapPin className="h-4 w-4" aria-hidden />
              {site.address.street}, {site.address.city}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-3 md:auto-rows-[260px] md:grid-cols-4 md:gap-4">
          {images.map((img, i) => (
            <li
              key={img.src}
              className={`group relative overflow-hidden rounded-xl bg-muted ${img.mobileSpan} md:aspect-auto ${img.desktopSpan} ${i >= 6 ? "hidden md:block" : ""}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes={img.sizes}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
              <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 pb-3 pt-10 text-xs font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                {img.alt}
              </span>
            </li>
          ))}
          <li className="col-span-2 flex items-center justify-center rounded-xl bg-secondary/70 p-8 text-center md:col-span-2">
            <p className="font-hand text-3xl leading-snug text-foreground md:text-4xl">
              Dođite po med vikendom
              <span className="mt-2 block font-sans text-sm font-medium text-muted-foreground">
                {site.hours.weekend} · {site.hours.weekdays.toLowerCase()}
              </span>
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
