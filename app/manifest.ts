import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pčelinjak Ljubojević",
    short_name: "Pčelinjak",
    description:
      "Porodični pčelinjak iz Donjeg Broca kod Bijeljine — domaći med, polen, propolis, matična mliječ, matice i rojevi.",
    theme_color: "#f7f1e6",
    background_color: "#f7f1e6",
    display: "standalone",
    start_url: "/",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  }
}
