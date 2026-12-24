import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { getDict, isLocale, defaultLocale } from "@/lib/i18n";
import { alternatesFor, socialFor } from "@/lib/seo";
import { MonetagZone } from "@/components/MonetagZone";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  const lang = isLocale(locale) ? locale : defaultLocale;
  return {
    title: dict.meta.faq.title,
    description: dict.meta.faq.description,
    alternates: alternatesFor(lang, "/faq"),
    ...socialFor(lang, "/faq", dict.meta.faq.title, dict.meta.faq.description),
  };
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faqItems.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">{dict.nav.faq}</span>
          <h1>{dict.pages.faq.title}</h1>
          <p>{dict.pages.faq.sub}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="wrap">
          <FaqList items={dict.faqItems} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MonetagZone zone="12560709" />
    </>
  );
}
