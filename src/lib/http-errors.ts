import { NextResponse } from "next/server";
import { getDict, isLocale, defaultLocale, type Locale } from "@/lib/i18n";

/**
 * The download link is opened by the browser itself, not by fetch, so a JSON
 * body would land on screen as raw text. When the request looks like a
 * navigation we answer with a small page that says what happened and offers a
 * way back; programmatic callers still get the JSON they can parse.
 */
export function wantsHtml(req: Request): boolean {
  const accept = req.headers.get("accept") || "";
  return accept.includes("text/html");
}

export function requestLocale(req: Request): Locale {
  const url = new URL(req.url);
  const q = url.searchParams.get("lang");
  if (q && isLocale(q)) return q;
  const header = (req.headers.get("accept-language") || "").toLowerCase();
  if (header.startsWith("en")) return "en";
  if (header.startsWith("ar")) return "ar";
  return defaultLocale;
}

const EXTRA: Record<Locale, Record<string, string>> = {
  ar: {
    BAD_TOKEN: "رابط التحميل ده انتهت صلاحيته أو مش صالح. ارجع للصفحة الرئيسية والصق الرابط من جديد.",
  },
  en: {
    BAD_TOKEN: "This download link has expired or is not valid. Go back to the homepage and paste the link again.",
  },
};

export function errorResponse(req: Request, code: string, status: number) {
  if (!wantsHtml(req)) {
    return NextResponse.json({ ok: false, code }, { status });
  }
  const lang = requestLocale(req);
  const dict = getDict(lang);
  const message =
    (dict.result.errors as Record<string, string>)[code] ||
    EXTRA[lang]?.[code] ||
    dict.result.errors.SERVER_ERROR;
  const home = `/${lang}`;
  const title = lang === "ar" ? "مفيش ملف في المرة دي" : "No file this time";
  const back = lang === "ar" ? "ارجع للصفحة الرئيسية" : "Back to the homepage";
  const dir = lang === "ar" ? "rtl" : "ltr";
  const html = `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} — Vidkano</title>
<style>
:root{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#050409;color:#f4f2ff;
font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px}
.card{max-width:520px;width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);
border-radius:18px;padding:28px;box-shadow:0 24px 60px -30px rgba(124,58,237,0.9)}
h1{font-size:1.25rem;margin:0 0 10px}
p{color:#a09bc0;line-height:1.6;margin:0 0 22px}
a{display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;text-decoration:none;
padding:11px 18px;border-radius:11px;font-weight:600}
code{color:#7b7599;font-size:12px}
</style></head><body><div class="card"><h1>${title}</h1><p>${message}</p>
<a href="${home}">${back}</a><p style="margin-top:18px"><code>${code}</code></p></div></body></html>`;
  return new NextResponse(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
