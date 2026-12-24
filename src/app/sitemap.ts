import type { MetadataRoute } from "next";
import { foto } from "@/data/foto";
import { sito } from "@/lib/sito";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/provino/", "/stampe/", "/magliette/"].map((p) => ({ url: sito + p })),
    ...foto.map((f) => ({ url: `${sito}/foto/${f.slug}/`, images: [`${sito}/foto/${f.codice}-1800.webp`] })),
  ];
}
