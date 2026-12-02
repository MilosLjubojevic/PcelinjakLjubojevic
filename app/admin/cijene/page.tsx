import { requireAdminPage } from "@/lib/supabase/admin-guard"
import { BeePricesAdmin } from "@/components/admin/bee-prices-admin"
import { parseBeePrices } from "@/lib/bee-prices"

export default async function AdminBeePricesPage() {
  const { supabase } = await requireAdminPage()

  const { data, error } = await supabase.from("Bee_prices").select("id, price")
  const missingTable = !!error || (data?.length ?? 0) !== 2

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-foreground">Cijene matica i rojeva</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Prodaju se samo lično preuzimanje. Cijena se odmah mijenja na sajtu, bez novog objavljivanja.
      </p>
      <div className="mt-6">
        <BeePricesAdmin initial={parseBeePrices(data)} missingTable={missingTable} />
      </div>
    </div>
  )
}
