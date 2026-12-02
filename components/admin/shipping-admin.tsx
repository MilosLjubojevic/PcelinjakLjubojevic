"use client"

import { useState } from "react"
import { saveShippingSettings } from "@/app/admin/actions"
import { calculateShipping, type ShippingConfig } from "@/lib/shipping"
import { formatKM } from "@/lib/types/database"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

const toStr = (n: number | null) => (n === null ? "" : String(n))
const num = (s: string) => Number(s.replace(",", "."))

export function ShippingAdmin({
  config,
  missingTables,
}: {
  config: ShippingConfig
  missingTables: boolean
}) {
  const [maxKg, setMaxKg] = useState(config.tiers.map((t) => toStr(t.max_kg)))
  const [prices, setPrices] = useState(config.tiers.map((t) => toStr(t.price)))
  const [freeMin, setFreeMin] = useState(toStr(config.freeShippingMin))
  const [saving, setSaving] = useState(false)

  const draft: ShippingConfig = {
    tiers: maxKg.map((kg, i) => ({ max_kg: num(kg) || 0.001, price: num(prices[i]) || 0 })),
    freeShippingMin: num(freeMin) > 0 ? num(freeMin) : null,
  }
  const top = draft.tiers[2]
  const examples = [5, 15, 25, top.max_kg + 5, top.max_kg * 2 + 7]

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveShippingSettings({
        tiers: maxKg.map((kg, i) => ({ id: i + 1, max_kg: num(kg), price: num(prices[i]) })),
        freeShippingMin: num(freeMin) > 0 ? num(freeMin) : null,
      })
      toast.success("Dostava sačuvana")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri čuvanju")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      {missingTables && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          Tabele za dostavu ne postoje. Pokrenite <code>supabase/shipping.sql</code> u Supabase SQL
          Editoru, pa osvježite stranicu.
        </p>
      )}

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-medium">Težinski razredi</h2>
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid grid-cols-[6rem_1fr_1fr] items-end gap-3">
              <p className="pb-2 text-sm text-muted-foreground">
                {i === 0 ? "Do" : `Preko ${maxKg[i - 1] || "…"} kg, do`}
              </p>
              <div className="space-y-1">
                <Label className="text-xs">Granica (kg)</Label>
                <Input
                  inputMode="decimal"
                  value={maxKg[i]}
                  onChange={(e) => setMaxKg(maxKg.map((v, j) => (j === i ? e.target.value : v)))}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Cijena (KM)</Label>
                <Input
                  inputMode="decimal"
                  value={prices[i]}
                  onChange={(e) => setPrices(prices.map((v, j) => (j === i ? e.target.value : v)))}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Granica je uključena (tačno {maxKg[0] || "…"} kg spada u prvi razred). Narudžba teža od{" "}
          {maxKg[2] || "…"} kg dijeli se na pakete: svaki puni paket košta {prices[2] || "…"} KM, a
          ostatak se naplaćuje po razredima iznad.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-medium">Besplatna dostava</h2>
        <div className="max-w-xs space-y-1">
          <Label className="text-xs">Besplatna dostava za narudžbe od (KM)</Label>
          <Input
            inputMode="decimal"
            placeholder="Prazno = isključeno"
            value={freeMin}
            onChange={(e) => setFreeMin(e.target.value)}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Računa se po cijeni proizvoda, bez dostave. Ostavite prazno ili 0 da bude isključeno.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-medium">Pregled</h2>
        <ul className="space-y-1 text-sm">
          {examples.map((kg) => {
            const q = calculateShipping(kg, 0, { ...draft, freeShippingMin: null })
            return (
              <li key={kg} className="flex justify-between border-b border-border py-1">
                <span>
                  {String(Math.round(kg * 100) / 100).replace(".", ",")} kg
                  {q.packages > 1 && ` (${q.packages} paketa)`}
                </span>
                <span className="tabular-nums">{formatKM(q.fee)}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <Button onClick={handleSave} disabled={saving || missingTables}>
        {saving ? "Čuvanje…" : "Sačuvaj"}
      </Button>
    </div>
  )
}
