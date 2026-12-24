import Link from "next/link";
import type { Metadata } from "next";
import { Downloader } from "@/components/Downloader";
import { PlatformGrid } from "@/components/PlatformGrid";
import { SectionHead } from "@/components/SectionHead";
import { FaqList } from "@/components/FaqList";
import { Reveal } from "@/components/Reveal";
import { BoltIcon, ShieldIcon, LayersIcon, GlobeIcon, PhoneIcon, SparkIcon, ArrowIcon } from "@/components/Icons";
import { getDict, isLocale, defaultLocale } from "@/lib/i18n";
import { alternatesFor, socialFor } from "@/lib/seo";
import { MonetagZone } from "@/components/MonetagZone";
import { AdcashBanner } from "@/components/AdcashBanner";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  const lang = isLocale(locale) ? locale : defaultLocale;
  return {
    title: dict.meta.home.title,
    description: dict.meta.home.description,
    alternates: alternatesFor(lang, ""),
    ...socialFor(lang, "", dict.meta.home.title, dict.meta.home.description),
  };
}

const featureIcons = [LayersIcon, BoltIcon, GlobeIcon, ShieldIcon, SparkIcon, PhoneIcon];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);

  return (
    <>
      <div className="wrap">
        <AdcashBanner zoneId="12596262" width={728} height={90} />
      </div>

      <section className="hero">
        <div className="wrap hero-inner">
          <div>
            <div className="badge-row">
              <span className="badge">
                <span className="dot" />
                {dict.hero.eyebrow}
              </span>
              <span className="badge">{lang === "ar" ? "بدون حساب" : "No account"}</span>
              <span className="badge">{lang === "ar" ? "عربي وإنجليزي" : "Arabic & English"}</span>
            </div>
            <h1>
              {dict.hero.titleLead}{" "}
              <span className="grad-text">{dict.hero.titleAccent}</span>
            </h1>
            <p className="hero-sub">{dict.hero.sub}</p>
            <Downloader dict={dict} locale={lang} />
          </div>
        </div>
      </section>

      <section className="section" id="platforms">
        <div className="wrap">
          <Reveal>
            <SectionHead
              eyebrow={dict.platforms.eyebrow}
              title={dict.platforms.title}
              sub={dict.platforms.sub}
              center
            />
          </Reveal>
          <Reveal delay={60}>
            <PlatformGrid dict={dict} locale={lang} />
          </Reveal>
          <div style={{ textAlign: "center", marginTop: 26 }}>
            <Link href={`/${lang}/platforms`} className="btn btn-ghost btn-sm">
              {dict.platforms.cta}
              <ArrowIcon size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <SectionHead eyebrow={dict.features.eyebrow} title={dict.features.title} sub={dict.features.sub} />
          </Reveal>
          <div className="feature-grid">
            {dict.features.items.map((item, i) => {
              const Icon = featureIcons[i] ?? SparkIcon;
              return (
                <Reveal key={item.title} delay={i * 40}>
                  <div className="feature">
                    <span className="feature-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <div className="wrap">
        <AdcashBanner zoneId="12596270" width={300} height={250} />
      </div>

      <section className="section" id="how">
        <div className="wrap">
          <Reveal>
            <SectionHead eyebrow={dict.how.eyebrow} title={dict.how.title} sub={dict.how.sub} />
          </Reveal>
          <div className="steps">
            {dict.how.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 60}>
                <div className="step">
                  <div className="step-num">{String(i + 1).padStart(2, "0")}</div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <Reveal>
            <SectionHead eyebrow={dict.faqPreview.eyebrow} title={dict.faqPreview.title} sub={dict.faqPreview.sub} />
          </Reveal>
          <Reveal>
            <FaqList items={dict.faqItems.slice(0, 4)} />
            <div style={{ marginTop: 22 }}>
              <Link href={`/${lang}/faq`} className="btn btn-ghost btn-sm">
                {dict.faqPreview.more}
                <ArrowIcon size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="cta-band">
              <h2>{dict.cta.title}</h2>
              <p>{dict.cta.sub}</p>
              <div style={{ marginTop: 22 }}>
                <Link href={`/${lang}#download`} className="btn btn-primary">
                  {dict.cta.button}
                  <ArrowIcon size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <MonetagZone zone="12560688" />
    </>
  );
}
