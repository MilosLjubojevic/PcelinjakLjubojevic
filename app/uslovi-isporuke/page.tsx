import type { Metadata } from "next"
import { ogDefaults } from "@/lib/seo"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { getShippingConfig } from "@/lib/supabase/public"
import { shippingTierLines } from "@/lib/shipping"
import { site } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Uslovi isporuke i povrata",
  description:
    "Uslovi isporuke, dostave i povrata za narudžbe sa Pčelinjaka Ljubojević — cijena dostave, rokovi, povrat robe.",
  robots: { index: true, follow: true },
  openGraph: { ...ogDefaults, url: "/uslovi-isporuke" },
  alternates: { canonical: "/uslovi-isporuke" },
}

export const revalidate = 300

export default async function UsloviIsporukePage() {
  const shippingConfig = await getShippingConfig()
  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-background pt-[4.5rem]">
        <section className="mx-auto max-w-3xl px-6 py-20 md:py-28">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-primary">
            Pravne napomene
          </p>
          <h1 className="font-serif text-4xl font-medium leading-tight text-foreground md:text-5xl">
            Uslovi Isporuke i Povrata
          </h1>
          <p className="mt-4 text-muted-foreground">
            Posljednje ažuriranje: 1. april 2026.
          </p>

          <div className="mt-12 space-y-10 text-foreground/85 leading-relaxed">
            <section>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-4">
                1. Dostava
              </h2>
              <p className="mb-3">
                Narudžbe šaljemo jednom sedmično — <strong>svakog utorka</strong>{" "}
                putem Brze pošte Srpske. Dostava je dostupna na svim adresama
                u Bosni i Hercegovini.
              </p>
              <ul className="ml-6 list-disc space-y-2">
                <li>
                  <strong>Cijena dostave</strong> zavisi od težine narudžbe:
                  <ul className="ml-6 mt-1 list-disc">
                    {shippingTierLines(shippingConfig).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  Narudžba teža od {String(shippingConfig.tiers[2].max_kg).replace(".", ",")} kg dijeli se na
                  više paketa: svaki puni paket naplaćuje se po cijeni
                  najtežeg razreda, a ostatak po razredu u koji spada.
                  {shippingConfig.freeShippingMin !== null && (
                    <>
                      {" "}Narudžbe od {String(shippingConfig.freeShippingMin).replace(".", ",")} KM (cijena
                      proizvoda) imaju besplatnu dostavu.
                    </>
                  )}
                </li>
                <li>
                  <strong>Rok isporuke:</strong> {site.policy.transitDaysMin}–{site.policy.transitDaysMax} radna dana od slanja
                </li>
                <li>
                  <strong>Praćenje paketa:</strong> Broj pošiljke dostavljamo
                  SMS-om ili e-mailom
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-4">
                2. Plaćanje
              </h2>
              <p>
                Sve narudžbe se plaćaju <strong>pouzećem</strong> — gotovinom
                kuriru pri preuzimanju paketa. Trenutno ne prihvatamo plaćanje
                kreditnim karticama niti bankovnom doznakom.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-4">
                3. Lično preuzimanje
              </h2>
              <p className="mb-3">
                Lično preuzimanje je dostupno na adresi pčelinjaka uz prethodni
                dogovor:
              </p>
              <address className="not-italic space-y-1 text-muted-foreground">
                <p>{site.address.street}, {site.address.postalCode} {site.address.city}</p>
                <p>
                  Tel:{" "}
                  <a href={site.phones[0].href} className="text-primary hover:underline">
                    {site.phones[0].display}
                  </a>
                </p>
                <p>Radno vrijeme: {site.hours.weekend.toLowerCase()}</p>
              </address>
              <p className="mt-3">
                <strong>Napomena:</strong> Pčelinje matice, rojevi i pčelinja
                društva mogu se isključivo preuzeti lično — dostava ovih
                proizvoda nije moguća.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-4">
                4. Povrat robe
              </h2>
              <p className="mb-3">
                Prihvatamo povrat robe u roku od <strong>{site.policy.returnDays} dana</strong> od
                datuma prijema, pod sljedećim uslovima:
              </p>
              <ul className="ml-6 list-disc space-y-2">
                <li>Proizvod nije otvoren i nalazi se u originalnoj ambalaži</li>
                <li>
                  Povrat nije moguć za prehrambene proizvode (med, polen,
                  propolis, matična mliječ) koji su otvoreni
                </li>
                <li>
                  Povrat živih pčela (matice, rojevi, društva) nije moguć nakon
                  preuzimanja
                </li>
              </ul>
              <p className="mt-3">
                Troškove povratne dostave snosi kupac, osim u slučaju pogrešno
                isporučenog ili oštećenog proizvoda — tada snosi troškove
                pčelinjak.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-4">
                5. Oštećena ili pogrešna roba
              </h2>
              <p>
                Ukoliko ste primili oštećen ili pogrešan proizvod, kontaktirajte
                nas u roku od {site.policy.damageReportHours} sati od preuzimanja sa fotografijom paketa i
                sadržaja. Zamijenit ćemo proizvod ili izvršiti povrat novca u
                cjelosti.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-4">
                6. Kontakt
              </h2>
              <p>Za pitanja u vezi sa narudžbama i isporukom:</p>
              <address className="mt-3 not-italic space-y-1 text-muted-foreground">
                {site.phones.map((p) => (
                  <p key={p.href}>Tel: <a href={p.href} className="text-primary hover:underline">{p.display}</a></p>
                ))}
                <p>Email: <a href={`mailto:${site.email}`} className="text-primary hover:underline">{site.email}</a></p>
              </address>
            </section>
          </div>

          <div className="mt-16 border-t border-border pt-8">
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              ← Nazad na početnu
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
