import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { locales, defaultLocale } from "@/lib/i18n";

const paths = ["", "/platforms", "/about", "/contact", "/faq", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return locales.flatMap((locale) =>
    paths.map((p) => ({
      url: `${site.url}/${locale}${p}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : 0.7,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${p}`])),
          "x-default": `${site.url}/${defaultLocale}${p}`,
        },
      },
    })),
  );
}
