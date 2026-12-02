import { site } from "@/lib/site-config"
import { beePriceInline, type BeePrices } from "@/lib/bee-prices"
import { shippingSummary, type ShippingConfig } from "@/lib/shipping"

export type Faq = { question: string; answer: string }

/**
 * Customer FAQ. Every answer uses only facts already published on the site
 * (lib/site-config.ts, /uslovi-isporuke, product pages). Answers are written
 * to stand alone, so search engines and AI assistants can quote them directly.
 */
const ship = site.shipping

export function buildGeneralFaq(shippingConfig: ShippingConfig, beePrices: BeePrices): Faq[] {
  return [
  {
    question: "Gdje mogu kupiti domaći med u Bijeljini?",
    answer: `Domaći med možete kupiti direktno od nas, na Pčelinjaku Ljubojević u Donjem Brocu kod Bijeljine (${site.address.street}). Naručite online uz dostavu na kućnu adresu ili dođite po med lično: ${site.hours.weekend.toLowerCase()}, a ${site.hours.weekdays.toLowerCase()}.`,
  },
  {
    question: "Kako mogu naručiti med i ostale proizvode?",
    answer: `Izaberite proizvod i pakovanje na stranici proizvoda, dodajte ga u korpu i upišite adresu za dostavu. Registracija nije potrebna. Narudžbu možete dogovoriti i telefonom na ${site.phones[0].display}.`,
  },
  {
    question: "Koliko košta dostava i kako se plaća?",
    answer: `${shippingSummary(shippingConfig)} Šaljemo Brzom poštom Srpske na sve adrese u Bosni i Hercegovini, a plaćate pouzećem, gotovinom kuriru pri preuzimanju paketa.`,
  },
  {
    question: "Koliko brzo stiže paket?",
    answer: `${ship.dispatch} Nakon slanja, paket stiže za ${site.policy.transitDaysMin}–${site.policy.transitDaysMax} radna dana.`,
  },
  {
    question: "Šaljete li med izvan Bosne i Hercegovine?",
    answer: "Ne. Trenutno šaljemo samo na adrese unutar Bosne i Hercegovine.",
  },
  {
    question: "Da li je vaš med filtriran ili pasterizovan?",
    answer: "Ne. Naš med je nefiltriran i nepasterizovan. Ne zagrijavamo ga, pakujemo ga sami u manjim serijama i ne dodajemo mu ništa.",
  },
  {
    question: "Mogu li doći lično po med?",
    answer: `Da. Na pčelinjaku u Donjem Brocu (${site.address.street}, ${site.address.city}) smo ${site.hours.weekend.toLowerCase()}. Radnim danima dolazak dogovaramo telefonom.`,
  },
  {
    question: "Prodajete li pčelinje matice, rojeve i pčelinja društva?",
    answer: `Da. Cijena matice je ${beePriceInline(beePrices.matice)}, roja na 5 ramova ${beePriceInline(beePrices.rojevi)}, a društva na 10 ili 20 LR ramova po dogovoru. Ponuda je sezonska, a preuzimanje je isključivo lično na pčelinjaku, uz prethodni dogovor.`,
  },
  {
    question: "Mogu li vratiti proizvod?",
    answer: `Neotvoren proizvod u originalnoj ambalaži možete vratiti u roku od ${site.policy.returnDays} dana od prijema. Otvorene prehrambene proizvode i žive pčele nije moguće vratiti. Ako stigne oštećen ili pogrešan proizvod, javite nam se u roku od ${site.policy.damageReportHours} sati sa fotografijom i zamijenit ćemo ga ili vratiti novac.`,
  },
]
}

/** Subset shown on honey/pollen category pages. */
export const buildShopFaq = (general: Faq[]): Faq[] => [general[2], general[3], general[5], general[6], general[8]]

/** Questions for the queens/swarms/colonies page. */
export const buildBeekeeperFaq = (beePrices: BeePrices): Faq[] => [
  {
    question: "Šaljete li matice, rojeve i društva poštom?",
    answer: "Ne. Matice, rojeve i pčelinja društva ne šaljemo. Preuzimaju se isključivo lično na našem pčelinjaku u Donjem Brocu kod Bijeljine.",
  },
  {
    question: "Šta sadrži roj na 5 ramova?",
    answer: `Roj ima mladu oplođenu maticu i 5 ramova: 3 rama sa leglom različite starosti i 2 rama sa hranom. Cijena je ${beePriceInline(beePrices.rojevi)}.`,
  },
  {
    question: "Šta trebam ponijeti za preuzimanje roja?",
    answer: "Ponesite svoju košnicu ili transportnu opremu. Ako opremu kupite kod nas, roj ostaje u njoj i spreman je za dalji razvoj.",
  },
  {
    question: "Kada su matice i rojevi dostupni?",
    answer: `Ponuda je sezonska i zavisi od razvoja društava. Prije dolaska nas nazovite na ${site.phones[0].display} da provjerimo šta je trenutno dostupno.`,
  },
]
