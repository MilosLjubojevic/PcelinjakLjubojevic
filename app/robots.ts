import type { MetadataRoute } from "next"
import { BASE_URL } from "@/lib/constants"

const disallow = ["/admin/", "/login", "/neovlascen", "/narudzba", "/auth/"]

/**
 * AI assistants and AI search engines that should be able to read and cite
 * the site. A crawler that matches its own group ignores the "*" group, so
 * each one repeats the same disallow list.
 * To opt out of AI *training* (not search), move "GPTBot", "Google-Extended",
 * "Applebot-Extended" and "CCBot" into a group with `disallow: "/"`.
 */
const aiCrawlers = [
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT browsing on a user's request
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended", // Gemini / AI Overviews grounding
  "Applebot-Extended",
  "Bingbot", // also powers Copilot
  "CCBot",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: aiCrawlers, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
