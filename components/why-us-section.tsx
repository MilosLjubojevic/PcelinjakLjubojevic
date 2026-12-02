import Image from "next/image"
import { BLUR_DATA_URL } from "@/lib/image-utils"
import { site } from "@/lib/site-config"

const reasons = [
  {
    title: "Porodična tradicija",
    text: `${site.yearsOfTradition} godina pčelarenja u istoj porodici. Sve što prodajemo potiče sa naših pčelinjaka.`,
  },
  {
    title: "Iskustvo koje dijelimo",
    text: "Poznajemo naše pčele, pašu i klimu Semberije. To znanje dijelimo i u savjetima na našem blogu.",
  },
  {
    title: "Direktno od proizvođača",
    text: "Bez posrednika i prodavnica između nas. Naručujete od nas, a mi lično pakujemo i šaljemo.",
  },
  {
    title: "Pažljivo pripremljeno",
    text: "Med je nefiltriran i nepasterizovan, pakovan u manjim serijama, bez ikakvih dodataka.",
  },
  {
    title: "Ličan pristup",
    text: "Javite se telefonom ili porukom. Pomoći ćemo vam da izaberete med, a pčelarima maticu ili roj.",
  },
]

export function WhyUsSection() {
  return (
    <section aria-labelledby="zasto-mi" className="py-20 md:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow">Zašto kupiti od nas</p>
            <h2 id="zasto-mi" className="heading-lg mt-5 text-foreground">
              Kada kupujete od pčelara, znate odakle je med
            </h2>
            <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[1.25rem] lg:block">
              <Image
                src="/images/pcelinjak/SlikaPcelinjakaUSumi.jpg"
                alt="Košnice Pčelinjaka Ljubojević uz rub šume"
                fill
                sizes="40vw"
                className="object-cover"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
            </div>
          </div>
        </div>

        <ol className="divide-y divide-border border-y border-border lg:col-span-7">
          {reasons.map((r, i) => (
            <li key={r.title} className="grid grid-cols-[3rem_1fr] gap-4 py-8 md:grid-cols-[4.5rem_1fr] md:py-10">
              <span className="font-serif text-2xl italic text-primary/70 md:text-3xl" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-serif text-2xl text-foreground">{r.title}</h3>
                <p className="mt-2 max-w-lg text-[1rem] leading-relaxed text-muted-foreground">{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
