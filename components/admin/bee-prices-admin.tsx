"use client"

import { useState } from "react"
import { saveBeePrices } from "@/app/admin/actions"
import { beePriceLabel, type BeePrices } from "@/lib/bee-prices"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

const toStr = (n: number | null) => (n === null ? "" : String(n))
// "" stays "" (Po dogovoru); anything else is sent as a number and validated on the server.
const toValue = (s: string) => (s.trim() === "" ? "" : Number(s.replace(",", ".")))

const FIELDS = [
  { key: "rojevi", label: "Roj na 5 ramova", note: "po roju" },
  { key: "matice", label: "Pčelinja matica", note: "po matici" },
] as const

export function BeePricesAdmin({
  initial,
  missingTable,
}: {
  initial: BeePrices
  missingTable: boolean
}) {
  const [values, setValues] = useState({ rojevi: toStr(initial.rojevi), matice: toStr(initial.matice) })
  // What customers see right now: the last saved (or loaded) prices, not the draft.
  const [live, setLive] = useState(initial)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveBeePrices({ rojevi: toValue(values.rojevi), matice: toValue(values.matice) })
      const next = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")))
      setLive({ rojevi: next(values.rojevi), matice: next(values.matice) })
      toast.success("Cijene sačuvane")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri čuvanju")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-xl space-y-8">
      {missingTable && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          Cijene se ne mogu pročitati, pa kupci trenutno vide <strong>Po dogovoru</strong>. Pokrenite{" "}
          <code>supabase/bee-prices.sql</code> u Supabase SQL Editoru, pa osvježite stranicu.
        </p>
      )}

      <section className="space-y-4">
        {FIELDS.map((f) => (
          <div key={f.key} className="max-w-xs space-y-1">
            <Label className="text-xs">
              {f.label} (KM {f.note})
            </Label>
            <Input
              inputMode="numeric"
              placeholder="Prazno = Po dogovoru"
              value={values[f.key]}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            />
          </div>
        ))}
        <p className="text-sm text-muted-foreground">
          Cijeli broj KM, od 1 do 9999. Ostavite prazno da se na sajtu prikaže „Po dogovoru”.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-xl font-medium">Na sajtu trenutno</h2>
        <ul className="space-y-1 text-sm">
          {FIELDS.map((f) => (
            <li key={f.key} className="flex justify-between border-b border-border py-1">
              <span>{f.label}</span>
              <span className="tabular-nums">{beePriceLabel(live[f.key])}</span>
            </li>
          ))}
          <li className="flex justify-between border-b border-border py-1">
            <span>Pčelinje društvo</span>
            <span>Po dogovoru</span>
          </li>
        </ul>
        <p className="text-xs text-muted-foreground">
          Google u pretrazi prikaže novu cijenu tek nakon što ponovo pročita stranicu (nekoliko sati do
          nekoliko dana).
        </p>
      </section>

      <Button onClick={handleSave} disabled={saving || missingTable}>
        {saving ? "Čuvanje…" : "Sačuvaj"}
      </Button>
    </div>
  )
}
