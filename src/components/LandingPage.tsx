import Link from "next/link";
import { Downloader } from "@/components/Downloader";
import { MonetagZone } from "@/components/MonetagZone";
import { Reveal } from "@/components/Reveal";
import { getDict } from "@/lib/i18n";
import { landings, type Landing } from "@/lib/landing";
import { site } from "@/lib/site";

/** One Arabic landing page: the search's own heading, the tool itself, three
 *  real steps, the questions people actually ask, and links to the sibling
 *  pages. One Monetag zone, mounted once, like every other page on the site. */
export function LandingPage({ landing }: { landing: Landing }) {
  const dict = getDict("ar");
  const related = landings.filter((l) => l.slug !== landing.slug);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: landing.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="hero" style={{ paddingBottom: 10 }}>
        <div className="wrap hero-inner">
          <div>
            <div className="badge-row">
              <span className="badge">
                <span className="dot" />
                {landing.query}
              </span>
              <span className="badge">{landing.faq.length} أسئلة متكررة</span>
            </div>
            <h1>
              <span className="grad-text">{landing.h1}</span>
            </h1>
            <p className="hero-sub">{landing.intro}</p>
            <Downloader dict={dict} locale="ar" />
          </div>
        </div>
      </section>

      <section className="section" id="steps">
        <div className="wrap">
          <Reveal>
            <h2 style={{ fontSize: "1.6rem", marginBottom: 18 }}>ثلاث خطوات، حوالي عشر ثواني</h2>
          </Reveal>
          <div className="steps">
            {landing.steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 60}>
                <div className="step">
                  <div className="step-num">{String(i + 1).padStart(2, "0")}</div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <Reveal>
            <h2 style={{ fontSize: "1.6rem", marginBottom: 18 }}>أسئلة بتتكرر</h2>
          </Reveal>
          <div style={{ display: "grid", gap: 14, maxWidth: 900 }}>
            {landing.faq.map((f, i) => (
              <Reveal key={f.q} delay={i * 50}>
                <div className="glass" style={{ padding: 22 }}>
                  <h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{f.q}</h3>
                  <p style={{ margin: 0 }}>{f.a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="more">
        <div className="wrap">
          <Reveal>
            <h2 style={{ fontSize: "1.3rem", marginBottom: 14 }}>صفحات تانية على نفس الموقع</h2>
          </Reveal>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {related.map((l) => (
              <Link key={l.slug} className="badge" href={`/ar/${l.slug}`}>
                {l.h1}
              </Link>
            ))}
            <Link className="badge" href="/ar/platforms">
              كل المنصات
            </Link>
            <Link className="badge" href="/ar">
              الصفحة الرئيسية
            </Link>
          </div>
          <p style={{ marginTop: 18, opacity: 0.8 }}>
            فيديوهات عامة فقط. VIDLUNO مش بيستضيف فيديوهات ولا بيمنح حقوق على أي محتوى.{" "}
            <Link href="/ar/terms">الشروط</Link> و<Link href="/ar/privacy">الخصوصية</Link>.
          </p>
          <p style={{ opacity: 0.6, fontSize: 13 }}>{site.url}</p>
        </div>
      </section>

      <MonetagZone zone="12560688" />
    </>
  );
}
