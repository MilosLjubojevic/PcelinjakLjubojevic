import { buildLlmsTxt } from "@/lib/llms"

// Regenerated at most once an hour so prices/stock stay current.
export const revalidate = 3600

export async function GET() {
  return new Response(await buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
