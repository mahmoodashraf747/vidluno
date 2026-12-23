import Link from "next/link";
import { Logo } from "./Logo";
import { PlatformIcon } from "./PlatformIcon";
import { PLATFORMS } from "@/lib/platforms";
import { site } from "@/lib/site";
import type { Dict, Locale } from "@/lib/i18n";

export function Footer({ dict, locale }: { dict: Dict; locale: Locale }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-about">
            <Logo locale={locale} />
            <p>{dict.footer.about}</p>
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              {PLATFORMS.filter((p) => p.status !== "unavailable").map((p) => (
                <span key={p.id} style={{ color: "var(--muted-2)", display: "inline-flex" }} title={p.name}>
                  <PlatformIcon name={p.icon} size={16} />
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4>{dict.footer.product}</h4>
            <div className="footer-links">
              <Link href={`/${locale}`}>{dict.nav.home}</Link>
              <Link href={`/${locale}/platforms`}>{dict.nav.platforms}</Link>
              <Link href={`/${locale}/faq`}>{dict.nav.faq}</Link>
            </div>
          </div>
          <div>
            <h4>{dict.footer.company}</h4>
            <div className="footer-links">
              <Link href={`/${locale}/about`}>{dict.nav.about}</Link>
              <Link href={`/${locale}/contact`}>{dict.nav.contact}</Link>
            </div>
          </div>
          <div>
            <h4>{dict.footer.legal}</h4>
            <div className="footer-links">
              <Link href={`/${locale}/privacy`}>{locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}</Link>
              <Link href={`/${locale}/terms`}>{locale === "ar" ? "شروط الاستخدام" : "Terms of Service"}</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {year} {site.name}. {dict.footer.rights}
          </span>
          <span>{dict.footer.note}</span>
        </div>
      </div>
    </footer>
  );
}
