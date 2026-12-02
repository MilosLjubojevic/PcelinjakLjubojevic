import Image from "next/image"
import { Truck } from "lucide-react"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { site } from "@/lib/site-config"
import { shippingFromText } from "@/lib/shipping"
import { getShippingConfig } from "@/lib/supabase/public"

const steps = [
  {
    title: "Briga o društvima",
    text: "Redovni pregledi, zdrava matica i dovoljno hrane. Jaka društva su osnova svega što radimo.",
    image: "/images/pcelinjak/SlikaMaticeSaLeglom.jpg",
    alt: "Matica sa zdravim leglom na ramu tokom pregleda društva",
  },
  {
    title: "Praćenje paše",
    text: "Pčele rade na livadama, u šumi i na medonosnom bilju oko pčelinjaka. Mi pratimo kada i šta cvjeta.",
    image: "/images/pcelinjak/SlikaPceleNaEvodiji.jpg",
    alt: "Pčele na cvijetu evodije, medonosne biljke kod pčelinjaka",
  },
  {
    title: "Vrcanje",
    text: "Med vrcamo iz ramova u kojima su pčele poklopile ćelije voskom, kada je med zreo.",
    image: "/images/pcelinjak/SlikaZatvorenogMedaURamu.jpg",
    alt: "Ram sa poklopljenim ćelijama zrelog meda",
  },
  {
    title: "Pakovanje",
    text: "Med i ostale proizvode pakujemo sami, u manjim serijama, bez filtriranja i pasterizacije.",
    image: "/images/pcelinjak/SlikaMedaUKanti.jpeg",
    alt: "Svježe izvrcan med u posudi prije pakovanja",
  },
]

export async function ProcessSection() {
  const shippingConfig = await getShippingConfig()
  return (
    <section aria-labelledby="proces-naslov" className="bg-bark py-20 text-bark-foreground md:py-28">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="eyebrow !text-honey">Od košnice do vaše kuće</p>
          <h2 id="proces-naslov" className="heading-lg mt-5">
            Svaki korak radimo sami, na našem pčelinjaku
          </h2>
        </div>

        <ol className="mt-14 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl sm:aspect-[4/5]">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 18vw"
                  className="object-cover"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                />
              </div>
              <StepText n={i + 1} title={s.title} text={s.text} />
            </li>
          ))}
          <li className="flex flex-col">
            <div className="flex aspect-[16/7] flex-col justify-between rounded-xl sm:aspect-[4/5] border border-bark-foreground/15 bg-bark-foreground/[0.04] p-6">
              <Truck className="h-8 w-8 text-honey" aria-hidden />
              <div>
                <p className="font-serif text-3xl leading-tight">{shippingFromText(shippingConfig)}</p>
                <p className="mt-1 text-sm text-bark-foreground/65">dostava, {site.shipping.payment.toLowerCase()}</p>
              </div>
            </div>
            <StepText
              n={5}
              title="Dostava"
              text="Šaljemo Brzom poštom Srpske na adrese u BiH, ili med preuzimate kod nas u Donjem Brocu."
            />
          </li>
        </ol>
      </div>
    </section>
  )
}

function StepText({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="mt-5">
      <p className="font-serif text-sm italic text-honey">Korak {n}</p>
      <h3 className="mt-1 font-serif text-xl">{title}</h3>
      <p className="mt-2 text-[0.93rem] leading-relaxed text-bark-foreground/70">{text}</p>
    </div>
  )
}
