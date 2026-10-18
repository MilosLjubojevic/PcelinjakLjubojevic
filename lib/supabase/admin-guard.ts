import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

async function getAllowedSession() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) return { supabase, user: null, allowed: false }

  const { data: allowed } = await supabase
    .from("allowed_emails")
    .select("id")
    .eq("email", user.email)
    .single()

  return { supabase, user, allowed: !!allowed }
}

/**
 * Re-checks auth + allow-list inside the server action itself.
 * Required because Next.js Server Actions are dispatched by action ID,
 * not reliably scoped to the page path that middleware.ts gates — so
 * middleware alone is not a safe enforcement boundary for these mutations.
 */
export async function requireAdmin() {
  const { supabase, allowed } = await getAllowedSession()
  if (!allowed) throw new Error("Unauthorized")
  return supabase
}

/** Same check for page/layout rendering, redirecting instead of throwing. */
export async function requireAdminPage() {
  const { supabase, user, allowed } = await getAllowedSession()
  if (!user) redirect("/login")
  if (!allowed) redirect("/neovlascen")
  return { supabase, email: user.email! }
}
