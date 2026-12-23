import type { Metadata } from "next";
import { defaultLocale, type Locale } from "./i18n";
import { site } from "./site";

/** The path one localized page is served at. Canonical and social URL are both
 *  built from this, so the two can never disagree. */
function pagePath(locale: Locale, path: string): string {
  const suffix = path && path !== "/" ? (path.startsWith("/") ? path : `/${path}`) : "";
  return `/${locale}${suffix}`;
}

/**
 * Every public page exists once per language. Each one names itself as the
 * canonical and names its counterpart in the other language, so a crawler that
 * lands on either side finds the other one. Paths are the ones the app already
 * serves, so a query string can never leak into a canonical.
 */
export function alternatesFor(locale: Locale, path = ""): Metadata["alternates"] {
  const suffix = path && path !== "/" ? (path.startsWith("/") ? path : `/${path}`) : "";
  return {
    canonical: pagePath(locale, path),
    languages: {
      ar: `/ar${suffix}`,
      en: `/en${suffix}`,
      "x-default": `/${defaultLocale}${suffix}`,
    },
  };
}

const OG_IMAGE = { width: 1200, height: 630 };

/**
 * Open Graph and Twitter metadata for one page. The URL is the canonical of
 * that page, the image is the sharing card for that language, and the title and
 * description are the page's own, never the homepage's.
 */
export function socialFor(
  locale: Locale,
  path: string,
  title: string,
  description: string,
): Pick<Metadata, "openGraph" | "twitter"> {
  const url = `${site.url}${pagePath(locale, path)}`;
  const image = `${site.url}/og/og-${locale}.png`;
  return {
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "website",
      images: [{ url: image, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
