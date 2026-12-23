import type { Metadata } from "next";
import { PlatformGrid } from "@/components/PlatformGrid";
import { SectionHead } from "@/components/SectionHead";
import { Reveal } from "@/components/Reveal";
import { CheckIcon } from "@/components/Icons";
import { PLATFORMS } from "@/lib/platforms";
import { getDict, isLocale, defaultLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(locale);
  return { title: dict.meta.platforms.title, description: dict.meta.platforms.description };
}

export default async function PlatformsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : defaultLocale;
  const dict = getDict(lang);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <span className="eyebrow">{dict.platforms.eyebrow}</span>
          <h1>{dict.pages.platforms.title}</h1>
          <p>{dict.pages.platforms.sub}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap">
          <Reveal>
            <PlatformGrid dict={dict} locale={lang} detailed />
          </Reveal>

          <Reveal>
            <div className="glass" style={{ padding: 24, marginTop: 34 }}>
              <h2 style={{ fontSize: "1.2rem", marginBottom: 14 }}>{dict.pages.platforms.rulesTitle}</h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
                {dict.pages.platforms.rules.map((rule) => (
                  <li key={rule} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--muted)", fontSize: 14.5 }}>
                    <span style={{ color: "var(--violet)", marginTop: 2, flex: "none" }}>
                      <CheckIcon size={16} />
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <div style={{ marginTop: 34, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14.5 }}>
                <thead>
                  <tr style={{ textAlign: "start", color: "var(--muted-2)", fontSize: 12.5, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    <th style={{ textAlign: "start", padding: "10px 12px" }}>{dict.pages.platforms.tablePlatform}</th>
                    <th style={{ textAlign: "start", padding: "10px 12px" }}>{dict.pages.platforms.tableState}</th>
                    <th style={{ textAlign: "start", padding: "10px 12px" }}>{dict.pages.platforms.tableNote}</th>
                  </tr>
                </thead>
                <tbody>
                  {PLATFORMS.map((p) => (
                    <tr key={p.id} style={{ borderTop: "1px solid var(--border-soft)" }}>
                      <td style={{ padding: "12px", fontWeight: 600 }}>{p.name}</td>
                      <td style={{ padding: "12px" }}>
                        <span className={`status ${p.status}`} style={{ margin: 0 }}>
                          {p.status === "live" ? dict.platforms.live : dict.platforms.testing}
                        </span>
                      </td>
                      <td style={{ padding: "12px", color: "var(--muted)" }}>
                        {p.status === "live"
                          ? lang === "ar" ? "فيديو من رابط عام" : "Public video from a link"
                          : lang === "ar" ? "قيد التحقق على هذه النسخة" : "Being verified on this deployment"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
