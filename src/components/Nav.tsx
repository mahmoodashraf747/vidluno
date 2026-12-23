"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MenuIcon, CloseIcon } from "./Icons";
import type { Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export function Nav({ locale, dict }: { locale: Locale; dict: Dict }) {
  const pathname = usePathname() || `/${locale}`;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const rest = pathname.replace(new RegExp(`^/${locale}`), "") || "";
  const other: Locale = locale === "ar" ? "en" : "ar";
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/platforms`, label: dict.nav.platforms },
    { href: `/${locale}/faq`, label: dict.nav.faq },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <>
      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="wrap nav-inner">
          <Logo locale={locale} />
          <nav className="nav-links" aria-label="Main">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="nav-link"
                data-active={pathname === l.href ? "true" : undefined}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <div className="lang-switch" role="group" aria-label={dict.common.language}>
              <Link href={`/${locale}${rest}`} data-active="true" hrefLang={locale}>
                {locale === "ar" ? "ع" : "EN"}
              </Link>
              <Link href={`/${other}${rest}`} hrefLang={other}>
                {other === "ar" ? "ع" : "EN"}
              </Link>
            </div>
            <ThemeToggle label={dict.common.theme} />
            <Link href={`/${locale}#download`} className="btn btn-primary btn-sm nav-cta">
              {dict.nav.cta}
            </Link>
            <button
              type="button"
              className="icon-btn nav-toggle"
              aria-label={open ? dict.common.close : dict.common.menu}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="mobile-menu" role="dialog" aria-label={dict.common.menu}>
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          <Link href={`/${locale}/platforms`}>{dict.nav.platforms}</Link>
        </div>
      )}
    </>
  );
}
