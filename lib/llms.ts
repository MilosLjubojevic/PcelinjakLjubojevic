import { BASE_URL } from "@/lib/constants"
import { posts } from "@/lib/blog-data"
import { buildGeneralFaq, buildBeekeeperFaq } from "@/lib/faq-data"
import { shippingSummary } from "@/lib/shipping"
import { productCategories, site } from "@/lib/site-config"
import { formatPrice, formatWeight, type ProductWithOptions } from "@/lib/types/database"
import { beePriceInline } from "@/lib/bee-prices"
import { getBeePrices, getProductsByTypes, getShippingConfig } from "@/lib/supabase/public"

/**
 * Builds /llms.txt (https://llmstxt.org): a plain-markdown summary that AI
 * assistants read to answer questions about the business accurately.
 * Facts come from lib/site-config.ts and live prices from Supabase, so it
 * never drifts from what the website shows.
 */

const url = (path: string) => `${BASE_URL}${path}`
const stripLinks = (s: string) => s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, h) => `${t} (${h.startsWith("/") ? url(h) : h})`)

function productLines(products: ProductWithOptions[]) {
  if (products.length === 0) {
    return ["- Online ponuda se trenutno ažurira; dostupnost i cijene provjerite telefonom."]
  }
  return products.map((p) => {
    const opts = (p.Product_price_options ?? [])
      .map((o) => `${formatWeight(o.size)} ${formatPrice(o.price)}${o.stock > 0 ? "" : " (trenutno nema)"}`)
      .join(", ")
    return `- ${p.product_name}${opts ? `: ${opts}` : ""}${p.desc ? ` — ${p.desc}` : ""}`
  })
}

export async function buildLlmsTxt(): Promise<string> {
  const [products, shippingConfig, beePrices] = await Promise.all([
    getProductsByTypes(["med", "polen"]),
    getShippingConfig(),
    getBeePrices(),
  ])
  const generalFaq = buildGeneralFaq(shippingConfig, beePrices)
  const byType = (t: string) => products.filter((p) => p.type.toLowerCase() === t)
  const updated = new Date().toISOString().slice(0, 10)

  return [
    `# ${site.name}`,
    "",
    `> Porodični pčelinjak iz Donjeg Broca kod Bijeljine (Semberija, Bosna i Hercegovina). Porodica Ljubojević pčelari ${site.yearsOfTradition} godina i brine o više od 200 pčelinjih društava na dva pčelinjaka. Prodaje domaći med, polen, propolis i matičnu mliječ direktno kupcima, uz dostavu po BiH i plaćanje pouzećem, te matice, rojeve i pčelinja društva za pčelare.`,
    "",
    `Ažurirano: ${updated}. Cijene su u KM (konvertibilna marka, BAM).`,
    "",
    "## Ključne činjenice",
    `- Naziv: ${site.name}`,
    `- Adresa: ${site.address.street}, ${site.address.postalCode} ${site.address.city}, ${site.address.country}`,
    `- Regija: ${site.address.region}`,
    `- Telefon: ${site.phones.map((p) => p.display).join(", ")}`,
    `- E-mail: ${site.email}`,
    `- Radno vrijeme za posjete: ${site.hours.weekend}; ${site.hours.weekdays.toLowerCase()}`,
    `- Google mape: ${site.mapsUrl}`,
    `- Pčelarstvo u porodici: ${site.yearsOfTradition} godina; ${site.colonies} pčelinjih društava; ${site.apiaries} pčelinjaka`,
    "- Med je nefiltriran i nepasterizovan, pakovan u manjim serijama, bez dodataka",
    "- Prodaja direktno od proizvođača, bez posrednika",
    "",
    "## Naručivanje, dostava i plaćanje",
    `- Online narudžba preko korpe na sajtu, bez registracije; ili telefonom na ${site.phones[0].display}`,
    `- Dostava: ${shippingSummary(shippingConfig)} ${site.shipping.courier}, samo na adrese u Bosni i Hercegovini`,
    `- Plaćanje: pouzećem, gotovinom kuriru`,
    `- Rokovi: ${site.shipping.dispatch} ${site.shipping.transit}.`,
    "- Lično preuzimanje na pčelinjaku uz dogovor",
    "- Matice, rojevi i društva: isključivo lično preuzimanje, ne šalju se",
    `- Povrat: neotvoreni proizvodi u roku od ${site.policy.returnDays} dana; oštećenu ili pogrešnu robu prijaviti u roku od ${site.policy.damageReportHours} sati`,
    `- Detalji: ${url("/uslovi-isporuke")}`,
    "",
    "## Trenutna ponuda i cijene",
    "",
    `### Med (${url("/proizvodi/med")})`,
    ...productLines(byType("med")),
    "",
    `### Polen, propolis i matična mliječ (${url("/proizvodi/polen")})`,
    ...productLines(byType("polen")),
    "",
    `### Matice, rojevi i pčelinja društva (${url("/proizvodi/matice")})`,
    `- Pčelinja matica: ${beePriceInline(beePrices.matice)}`,
    `- Roj na 5 ramova (mlada oplođena matica, 3 rama legla, 2 rama hrane): ${beePriceInline(beePrices.rojevi)}`,
    "- Pčelinje društvo na 10 ili 20 LR ramova: cijena po dogovoru",
    "- Sezonska ponuda; samo lično preuzimanje u Donjem Brocu",
    "",
    "## Stranice",
    `- [Početna](${url("/")}): ko smo, proizvodi, kako naručiti, kontakt`,
    ...productCategories.map((c) => `- [${c.name}](${url(c.href)}): ${c.description}`),
    `- [Savjeti o pčelarstvu](${url("/blog")}): članci iz prakse`,
    `- [Uslovi isporuke i povrata](${url("/uslovi-isporuke")})`,
    `- [Kontakt](${url("/#kontakt")})`,
    "",
    "## Članci",
    ...[...posts]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((p) => `- [${p.title}](${url(`/blog/${p.slug}`)}): ${p.seoDescription ?? p.excerpt}`),
    "",
    "## Česta pitanja",
    ...[...generalFaq, ...buildBeekeeperFaq(beePrices)].flatMap((f) => [`### ${f.question}`, f.answer, ""]),
    "## Optional",
    `- [Puni sadržaj članaka](${url("/llms-full.txt")}): svi članci u običnom tekstu`,
    "",
  ].join("\n")
}

export async function buildLlmsFullTxt(): Promise<string> {
  const head = await buildLlmsTxt()
  const articles = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((p) => {
      const parts = [
        `# ${p.title}`,
        "",
        `URL: ${url(`/blog/${p.slug}`)}`,
        `Objavljeno: ${p.date}${p.lastModified ? ` · Ažurirano: ${p.lastModified}` : ""} · Kategorija: ${p.category}`,
        "",
        ...p.content.map(stripLinks),
      ]
      for (const s of p.sections ?? []) {
        parts.push("", `## ${s.title}`, "", ...s.content.map(stripLinks))
      }
      return parts.join("\n")
    })
  return [head, "---", "", ...articles.flatMap((a) => [a, "", "---", ""])].join("\n")
}
