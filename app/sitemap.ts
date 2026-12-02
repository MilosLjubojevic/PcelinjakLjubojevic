import type { MetadataRoute } from "next"
import { posts } from "@/lib/blog-data"
import { BASE_URL } from "@/lib/constants"
import { productCategories } from "@/lib/site-config"

const img = (path: string) => `${BASE_URL}${path}`

export default function sitemap(): MetadataRoute.Sitemap {
  const blogUrls = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.lastModified ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    images: [img(post.heroImage), ...post.images.map((i) => img(i.src))],
  }))

  const categoryImages: Record<string, string[]> = {
    med: ["/images/product-comb.jpg", "/images/pcelinjak/SlikaOtvorenogMedauRamu.jpg"],
    polen: ["/images/SlikaPolenaUTegli.jpg", "/images/pcelinjak/SlikaPolena.jpg"],
    matice: ["/images/pcelinjak/SlikaMaticeSaLeglom.jpg", "/images/pcelinjak/SlikaPcelinjakaUSumi.jpg", "/images/SlikaOplodnjaka.jpg"],
  }

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
      images: [
        img("/images/HeaderBeeyard.jpg"),
        img("/images/pcelinjak/SlikaRojaNaGrani.jpg"),
        img("/images/pcelinjak/SlikaRamaSaMedom.jpg"),
        ...productCategories.map((c) => img(c.image)),
      ],
    },
    {
      url: `${BASE_URL}/proizvodi/med`,
      lastModified: new Date(),
      images: categoryImages.med.map(img),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/proizvodi/polen`,
      lastModified: new Date(),
      images: categoryImages.polen.map(img),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/proizvodi/matice`,
      lastModified: new Date(),
      images: categoryImages.matice.map(img),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(
        posts.map((p) => p.lastModified ?? p.date).sort().at(-1) ?? Date.now()
      ),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...blogUrls,
    {
      url: `${BASE_URL}/politika-privatnosti`,
      lastModified: new Date("2026-04-01"),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/uslovi-isporuke`,
      lastModified: new Date("2026-04-01"),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    },
  ]
}
