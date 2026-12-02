import { requireAdminPage } from "@/lib/supabase/admin-guard"
import { ShippingAdmin } from "@/components/admin/shipping-admin"
import { parseShippingConfig } from "@/lib/shipping"

export default async function AdminShippingPage() {
  const { supabase } = await requireAdminPage()

  const [tiers, settings] = await Promise.all([
    supabase.from("Shipping_tiers").select("id, max_kg, price").order("max_kg"),
    supabase.from("Shipping_settings").select("free_shipping_min").eq("id", 1).maybeSingle(),
  ])

  const config = parseShippingConfig(tiers.data, settings.data)
  const missingTables = !!tiers.error || (tiers.data?.length ?? 0) !== 3

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-foreground">Dostava</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Cijena dostave zavisi od ukupne težine narudžbe.
      </p>
      <div className="mt-6">
        <ShippingAdmin config={config} missingTables={missingTables} />
      </div>
    </div>
  )
}
