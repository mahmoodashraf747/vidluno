import { notFound } from "next/navigation";
import Script from "next/script";
import type { Metadata } from "next";
import { Inter, Space_Grotesk, Cairo } from "next/font/google";
import "../globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { getDict, isLocale, locales } from "@/lib/i18n";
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
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.meta.home.title, template: `%s — ${site.name}` },
    description: dict.meta.home.description,
    applicationName: site.name,
    openGraph: {
      siteName: site.name,
      type: "website",
    },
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
  // An unknown locale is not a page: without this, /anything.png renders the
  // homepage with a 200 and a sharing crawler gets HTML where it expected an image.
  if (!isLocale(locale)) notFound();
  const lang = locale;
  const dict = getDict(lang);

  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${sans.variable} ${display.variable} ${arabic.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta name="theme-color" content="#050409" />
        <meta name="monetag" content="30f49cb04801af3b10bcdd6f3f0ea002" />
        <meta name="clckd" content="b9a71af8b9f756b2268d836f6e696403" />
        <Script id="aclib" src="https://acscdn.com/script/aclib.js" strategy="beforeInteractive" />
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
