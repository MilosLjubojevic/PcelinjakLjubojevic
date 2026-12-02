import { notFound } from "next/navigation"
import { productCategories } from "@/lib/site-config"

/**
 * Validates the category before the page's loading.tsx starts streaming.
 * Calling notFound() here (instead of only in page.tsx) makes unknown
 * categories return a real HTTP 404 rather than a 200 "soft 404".
 */
export default async function CategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ type: string }>
}) {
  const { type } = await params
  if (!productCategories.some((c) => c.slug === type)) notFound()
  return children
}
