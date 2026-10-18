import { requireAdminPage } from "@/lib/supabase/admin-guard"
import { AdminNav } from "@/components/admin/admin-nav"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { email } = await requireAdminPage()

  return (
    <div className="min-h-screen bg-background">
      <AdminNav userEmail={email} />
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  )
}
