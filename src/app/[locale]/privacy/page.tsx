import type { Metadata } from "next";
import { getDict, isLocale, defaultLocale } from "@/lib/i18n";
import { alternatesFor, socialFor } from "@/lib/seo";
import { MonetagZone } from "@/components/MonetagZone";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  const lang = isLocale(locale) ? locale : defaultLocale;
  return {
    title: dict.meta.privacy.title,
    description: dict.meta.privacy.description,
    alternates: alternatesFor(lang, "/privacy"),
    ...socialFor(lang, "/privacy", dict.meta.privacy.title, dict.meta.privacy.description),
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);
  const page = dict.pages.privacy;

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{page.title}</h1>
          <p style={{ fontSize: 14 }}>{page.updated}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="prose">
            {page.sections.map((s) => (
              <div key={s.h}>
                <h2>{s.h}</h2>
                {s.p.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
      <MonetagZone zone="12560709" />
    </>
  );
}
