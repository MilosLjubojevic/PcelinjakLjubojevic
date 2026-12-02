import { site } from "@/lib/site-config"

const facts = [
  { value: String(site.yearsOfTradition), label: "godina porodičnog pčelarenja" },
  { value: site.colonies, label: "pčelinjih društava" },
  { value: String(site.apiaries), label: "pčelinjaka u našoj brizi" },
  { value: "0", label: "posrednika između nas i vas" },
]

export function HeritageStrip() {
  return (
    <section aria-label="Pčelinjak u brojkama" className="border-y border-border bg-card">
      <div className="container-site">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={`flex flex-col gap-1 py-8 md:py-10 ${i % 2 === 1 ? "pl-6 md:pl-10" : ""} ${
                i > 0 ? "lg:border-l lg:border-border lg:pl-10" : ""
              } ${i % 2 === 1 ? "border-l border-border" : ""} ${i < 2 ? "border-b border-border lg:border-b-0" : ""}`}
            >
              <dt className="order-2 text-sm leading-snug text-muted-foreground">{f.label}</dt>
              <dd className="order-1 font-serif text-4xl font-normal tracking-tight text-foreground md:text-5xl">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
