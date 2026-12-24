import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/lib/i18n";

const PUBLIC_FILE = /\.(?:png|jpg|jpeg|svg|ico|webp|txt|xml|json|webmanifest|woff2?)$/i;

/** Files that really exist under public/. Anything else that looks like a file
 *  is a 404, never the homepage: a sharing crawler that asks for a missing image
 *  must not receive HTML with a 200. */
const PUBLIC_ASSETS = new Set([
  "/favicon.svg",
  "/og/og-ar.png",
  "/og/og-en.png",
  "/robots.txt",
  "/sitemap.xml",
  // Site-verification files are served exactly as written; anything else that
  // looks like a file is still a 404 rather than the homepage.
  "/f1d897eda0fe646c4bd5.txt",
]);

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next")
  ) {
    return NextResponse.next();
  }

  // Hidden ad-wiring test page: served as-is at /adtest, never redirected to a
  // locale and never linked from the site.
  if (pathname === "/adtest") return NextResponse.next();

  if (PUBLIC_FILE.test(pathname)) {
    if (PUBLIC_ASSETS.has(pathname)) return NextResponse.next();
    return new NextResponse("Not found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return NextResponse.next();

  const cookieLocale = req.cookies.get("vidluno-locale")?.value;
  const locale = locales.includes(cookieLocale as never) ? cookieLocale! : defaultLocale;
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except Next's own assets and the API. File-like paths are matched
  // too, so a missing image gets a real 404 instead of the homepage; PUBLIC_ASSETS
  // above decides which files are really ours.
  matcher: ["/((?!api|_next).*)"],
};
