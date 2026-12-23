import type { Metadata } from "next";
import { Inter, Space_Grotesk, Cairo } from "next/font/google";
import "../globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { getDict, isLocale, locales, defaultLocale } from "@/lib/i18n";
import { site } from "@/lib/site";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const arabic = Cairo({ subsets: ["arabic", "latin"], variable: "--font-arabic", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  const lang = isLocale(locale) ? locale : defaultLocale;
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.meta.home.title, template: `%s — ${site.name}` },
    description: dict.meta.home.description,
    applicationName: site.name,
    alternates: {
      canonical: `/${lang}`,
      languages: { ar: "/ar", en: "/en", "x-default": "/ar" },
    },
    openGraph: {
      title: dict.meta.home.title,
      description: dict.meta.home.description,
      siteName: site.name,
      locale: lang === "ar" ? "ar_EG" : "en_US",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: dict.meta.home.title, description: dict.meta.home.description },
    icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
  };
}

const themeScript = `(function(){try{var t=localStorage.getItem('vidluno-theme')||'dark';document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);

  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${sans.variable} ${display.variable} ${arabic.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta name="theme-color" content="#050409" />
      </head>
      <body>
        <div className="bg-layers" aria-hidden="true">
          <span className="bg-orb a" />
          <span className="bg-orb b" />
        </div>
        <Nav locale={lang} dict={dict} />
        <main>{children}</main>
        <Footer dict={dict} locale={lang} />
      </body>
    </html>
  );
}
