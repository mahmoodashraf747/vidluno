import Link from "next/link";

export function Logo({ locale, small = false }: { locale: string; small?: boolean }) {
  return (
    <Link href={`/${locale}`} className="logo" aria-label="VIDLUNO home">
      <span className="logo-mark" aria-hidden="true">
        <svg width={small ? 18 : 20} height={small ? 18 : 20} viewBox="0 0 24 24" fill="none">
          <path d="M9 7.5v9a1 1 0 0 0 1.53.85l7-4.5a1 1 0 0 0 0-1.7l-7-4.5A1 1 0 0 0 9 7.5Z" fill="#fff" />
        </svg>
      </span>
      <span className="logo-word">
        VID<span>LUNO</span>
      </span>
    </Link>
  );
}
