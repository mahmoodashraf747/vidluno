import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { locales, defaultLocale } from "@/lib/i18n";
import { landings } from "@/lib/landing";

const paths = ["", "/platforms", "/about", "/contact", "/faq", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const localized = locales.flatMap((locale) =>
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

  // The Arabic landing pages are Arabic-only, so they are listed once each
  // with no language alternates rather than as a pair that does not exist.
  const landingEntries = landings.map((l) => ({
    url: `${site.url}/ar/${l.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...localized, ...landingEntries];
}
