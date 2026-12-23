import type { Metadata } from "next";
import { defaultLocale, type Locale } from "./i18n";

/**
 * Every public page exists once per language. Each one names itself as the
 * canonical and names its counterpart in the other language, so a crawler that
 * lands on either side finds the other one. Paths are the ones the app already
 * serves, so a query string can never leak into a canonical.
 */
export function alternatesFor(locale: Locale, path = ""): Metadata["alternates"] {
  const suffix = path && path !== "/" ? (path.startsWith("/") ? path : `/${path}`) : "";
  return {
    canonical: `/${locale}${suffix}`,
    languages: {
      ar: `/ar${suffix}`,
      en: `/en${suffix}`,
      "x-default": `/${defaultLocale}${suffix}`,
    },
  };
}
