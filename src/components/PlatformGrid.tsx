import Link from "next/link";
import { PLATFORMS } from "@/lib/platforms";
import { PlatformIcon } from "./PlatformIcon";
import type { Dict, Locale } from "@/lib/i18n";

export function PlatformGrid({ dict, locale, detailed = false }: { dict: Dict; locale: Locale; detailed?: boolean }) {
  return (
    <div className="platform-grid">
      {PLATFORMS.map((p) => (
        <Link
          key={p.id}
          href={detailed ? `/${locale}` : `/${locale}/platforms`}
          className="platform-card"
          style={{ ["--brand" as string]: p.color }}
        >
          <span className="platform-icon" aria-hidden="true">
            <PlatformIcon name={p.icon} />
          </span>
          <span>
            <span className="platform-name" style={{ display: "block" }}>
              {p.name}
            </span>
            <span className="platform-note">
              {detailed ? (p.status === "live" ? dict.platforms.live : dict.platforms.testing) : "video"}
            </span>
          </span>
          <span className={`status ${p.status}`}>
            {p.status === "live" ? dict.platforms.live : dict.platforms.testing}
          </span>
        </Link>
      ))}
    </div>
  );
}
