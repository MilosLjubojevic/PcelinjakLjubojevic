/**
 * Single source of truth for business facts shown across the site.
 *
 * Everything here comes from the existing website content. If a fact changes
 * (phone, hours, years of tradition…), change it here and it updates in the
 * header, footer, contact section, product pages and structured data.
 *
 * ⚠️  Items marked VERIFY were inconsistent in the old content — confirm them.
 */

export const site = {
  name: "Pčelinjak Ljubojević",
  family: "Porodica Ljubojević",

  /**
   * VERIFY: the old site says "45 godina" in most places, the beekeeping guide
   * says "40+ godina", and the redesign brief mentioned 1980 (= 46 years in
   * 2026). Update this one number once the founding year is confirmed.
   */
  yearsOfTradition: 45,
  colonies: "200+",
  apiaries: 2,

  address: {
    street: "Donji Brodac 90",
    village: "Donji Brodac",
    city: "Bijeljina",
    postalCode: "76300",
    region: "Semberija",
    country: "Bosna i Hercegovina",
    countryCode: "BA",
  },
  geo: { latitude: 44.77, longitude: 19.25 },

  mapsUrl:
    "https://www.google.com/maps/place/Pcelinjak+Ljubojevic/data=!4m2!3m1!1s0x0:0x675e009c76f6e038",

  phones: [
    { display: "+387 66 861 439", href: "tel:+38766861439", short: "066 861 439" },
    { display: "+387 65 994 971", href: "tel:+38765994971", short: "065 994 971" },
  ],
  /** Viber chat on the primary phone number (066 861 439). Chat only, no call. */
  viber: {
    display: "066 861 439",
    href: "viber://chat?number=%2B38766861439",
    label: "Pišite nam na Viber",
    note: "Odgovaramo čim stignemo.",
  },
  email: "milos.ljubojevic36@gmail.com",
  /** Sender of the contact-form emails (a domain verified in Resend). */
  emailFrom: "Pčelinjak Ljubojević <kontakt@pcelinjakljubojevicbijeljina.com>",
  owner: "Miloš Ljubojević",

  /** Terms quoted in the legal pages, FAQ, llms.txt and structured data. */
  policy: {
    returnDays: 14,
    damageReportHours: 48,
    transitDaysMin: 1,
    transitDaysMax: 3,
  },

  hours: {
    weekend: "Subota i nedjelja, 10:00–16:00",
    weekdays: "Radnim danima po dogovoru",
    short: "Vikendom 10–16h",
  },

  shipping: {
    // Cijena dostave is not here: it comes from the database (see lib/shipping.ts, /admin/dostava).
    courier: "Brza pošta Srpske",
    area: "Bosna i Hercegovina",
    payment: "Plaćanje pouzećem",
    /**
     * VERIFY: the delivery terms page says orders ship on Tuesday ("utorkom"),
     * while the product and order-success pages said Wednesday ("srijedom").
     * Put the correct day here, e.g. "Narudžbe šaljemo svake srijede."
     */
    dispatch: "Narudžbe šaljemo jednom sedmično.",
    transit: "Isporuka 1–3 radna dana od slanja",
  },
} as const

export const primaryPhone = site.phones[0]

export const nav = [
  { label: "Početna", href: "/" },
  { label: "Naša priča", href: "/#nasa-prica" },
  { label: "Proizvodi", href: "/#proizvodi" },
  { label: "Naš pčelinjak", href: "/#pcelinjak" },
  { label: "Savjeti", href: "/blog" },
  { label: "Kontakt", href: "/#kontakt" },
] as const

export const productCategories = [
  {
    slug: "med",
    href: "/proizvodi/med",
    name: "Med i proizvodi od meda",
    short: "Med",
    includes: ["Domaći med", "Kremasti med"],
    description:
      "Med sa livada i šuma oko našeg pčelinjaka. Nefiltriran, nepasterizovan i pakovan u manjim serijama.",
    image: "/images/product-comb.jpg",
    imageAlt: "Tegla domaćeg meda pored saća",
    audience: "Za vaš sto",
  },
  {
    slug: "polen",
    href: "/proizvodi/polen",
    name: "Polen, propolis i matična mliječ",
    short: "Polen i propolis",
    includes: ["Cvjetni polen", "Propolis", "Matična mliječ"],
    description:
      "Ostali proizvodi iz naših košnica, sakupljeni i pripremljeni na pčelinjaku, bez dodataka.",
    image: "/images/SlikaPolenaUTegli.jpg",
    imageAlt: "Cvjetni polen u staklenoj tegli",
    audience: "Iz košnice",
  },
  {
    slug: "matice",
    href: "/proizvodi/matice",
    name: "Matice, rojevi i pčelinja društva",
    short: "Za pčelare",
    includes: ["Matice", "Rojevi na 5 ramova", "Društva na LR ramovima"],
    description:
      "Za pčelare koji proširuju ili obnavljaju pčelinjak. Sezonska ponuda, preuzimanje lično na pčelinjaku.",
    image: "/images/SlikaOplodnjaka.jpg",
    imageAlt: "Oplodnjaci za matice na Pčelinjaku Ljubojević",
    audience: "Za pčelare",
  },
] as const

export type ProductCategory = (typeof productCategories)[number]

/**
 * Genuine customer reviews only. Leave empty until you have reviews you are
 * allowed to publish (e.g. copied with permission from Google Maps).
 * When empty, the site links to the Google Maps listing instead.
 */
export const reviews: { quote: string; author: string; source: string }[] = []
