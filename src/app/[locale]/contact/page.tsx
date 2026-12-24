import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/lib/site";
import { getDict, isLocale, defaultLocale } from "@/lib/i18n";
import { alternatesFor, socialFor } from "@/lib/seo";
import { MonetagZone } from "@/components/MonetagZone";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  const lang = isLocale(locale) ? locale : defaultLocale;
  return {
    title: dict.meta.contact.title,
    description: dict.meta.contact.description,
    alternates: alternatesFor(lang, "/contact"),
    ...socialFor(lang, "/contact", dict.meta.contact.title, dict.meta.contact.description),
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">{dict.nav.contact}</span>
          <h1>{dict.pages.contact.title}</h1>
          <p>{dict.pages.contact.sub}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="wrap">
          <ContactForm dict={dict} />
          {site.contactEmail && (
            <p style={{ marginTop: 20, fontSize: 14.5 }}>
              {dict.pages.contact.direct} <a href={`mailto:${site.contactEmail}`} style={{ color: "var(--violet)" }} dir="ltr">{site.contactEmail}</a>
            </p>
          )}
        </div>
      </section>
      <MonetagZone zone="12560688" />
    </>
  );
}
