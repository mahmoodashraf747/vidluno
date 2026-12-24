import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { getDict, isLocale, defaultLocale } from "@/lib/i18n";
import { alternatesFor, socialFor } from "@/lib/seo";
import { MonetagZone } from "@/components/MonetagZone";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  const lang = isLocale(locale) ? locale : defaultLocale;
  return {
    title: dict.meta.about.title,
    description: dict.meta.about.description,
    alternates: alternatesFor(lang, "/about"),
    ...socialFor(lang, "/about", dict.meta.about.title, dict.meta.about.description),
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">{dict.nav.about}</span>
          <h1>{dict.pages.about.title}</h1>
          <p>{dict.pages.about.intro}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="wrap">
          <div style={{ display: "grid", gap: 18, maxWidth: 900 }}>
            {dict.pages.about.blocks.map((b, i) => (
              <Reveal key={b.h} delay={i * 60}>
                <div className="glass" style={{ padding: 26 }}>
                  <h2 style={{ fontSize: "1.25rem", marginBottom: 10 }}>{b.h}</h2>
                  <p style={{ margin: 0 }}>{b.p}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <MonetagZone zone="12560688" />
    </>
  );
}
