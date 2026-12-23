import Link from "next/link";
import { PLATFORMS } from "@/lib/platforms";
import { PlatformIcon } from "./PlatformIcon";
import type { Dict, Locale } from "@/lib/i18n";

const STATE_LABEL: Record<string, { en: string; ar: string }> = {
  working: { en: "Working", ar: "شغّالة" },
  limited: { en: "Limited", ar: "محدودة" },
  unavailable: { en: "Currently Unavailable", ar: "غير متاحة حاليًا" },
  testing: { en: "Testing", ar: "تحت الاختبار" },
};

const STATE_COLOR: Record<string, string> = {
  working: "#3ddc97",
  limited: "#ffb84d",
  unavailable: "#ff6b6b",
  testing: "#8b93a7",
};

export function PlatformGrid({ dict, locale, detailed = false }: { dict: Dict; locale: Locale; detailed?: boolean }) {
  return (
    <div className="platform-grid">
      {PLATFORMS.filter((p) => p.status !== "unavailable").map((p) => {
        const label = STATE_LABEL[p.status] ?? STATE_LABEL.testing;
        const note = locale === "ar" ? p.note?.ar : p.note?.en;
        return (
          <Link
            key={p.id}
            href={detailed ? `/${locale}` : `/${locale}/platforms`}
            className="platform-card"
            style={{ ["--brand" as string]: p.color }}
          >
            <span className="platform-icon" aria-hidden="true">
              <PlatformIcon name={p.icon} />
            </span>
            <span className="platform-name">{p.name}</span>
            <span
              title={note}
              style={{
                fontSize: 11,
                lineHeight: 1.2,
                padding: "2px 8px",
                borderRadius: 999,
                border: `1px solid ${STATE_COLOR[p.status] ?? STATE_COLOR.testing}`,
                color: STATE_COLOR[p.status] ?? STATE_COLOR.testing,
                whiteSpace: "nowrap",
              }}
            >
              {locale === "ar" ? label.ar : label.en}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
