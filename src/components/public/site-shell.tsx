"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CalendarCheck, Menu as MenuIcon, ShoppingBag, X } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  type Locale,
  formatDateLocalized,
  normalizeLocale,
  publicCopy,
  translateContent,
  withLocale,
} from "@/lib/i18n";

type SiteShellProps = {
  initialLocale: Locale;
  restaurant: {
    name: string;
    tagline: string;
    phone: string;
    address: string;
    email: string;
    hours: { day: string; open: string; close: string }[];
    theme: {
      background: string;
      card: string;
      cardSoft: string;
      text: string;
      muted: string;
      accent: string;
      accentStrong: string;
      border: string;
      glow: string;
    };
  };
  announcements?: Array<{
    id: string;
    title: string;
    body: string;
    ctaLabel: string | null;
    ctaHref: string | null;
  }>;
  children: ReactNode;
};

const navKeys = [
  ["home", "/"],
  ["menu", "/menu"],
  ["about", "/about"],
  ["events", "/events"],
  ["reservation", "/reservation"],
  ["contact", "/contact"],
] as const;

function useLocale(initialLocale: Locale) {
  const searchParams = useSearchParams();
  return normalizeLocale(searchParams.get("lang") ?? initialLocale);
}

function localeHref(href: string, locale: Locale) {
  return withLocale(href, locale);
}

function useIsActiveNav(href: string) {
  const pathname = usePathname();
  // For home ("/"), exact match only; for others, startsWith
  if (href === "/") {
    return pathname === "/" || pathname.match(/^\/[^/]+\/?$/);
  }
  return pathname.includes(href);
}

function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function buildHref(nextLocale: Locale) {
    const query = new URLSearchParams(searchParams.toString());

    if (nextLocale === "en") {
      query.set("lang", "en");
    } else {
      query.delete("lang");
    }

    const nextQuery = query.toString();
    return `${pathname}${nextQuery ? `?${nextQuery}` : ""}`;
  }

  return (
    <div className="language-switcher" aria-label="Dil seçimi">
      <Link
        href={buildHref("tr")}
        className={locale === "tr" ? "is-active" : ""}
        aria-current={locale === "tr" ? "true" : undefined}
      >
        TR
      </Link>
      <span aria-hidden="true">/</span>
      <Link
        href={buildHref("en")}
        className={locale === "en" ? "is-active" : ""}
        aria-current={locale === "en" ? "true" : undefined}
      >
        EN
      </Link>
    </div>
  );
}

function NavLink({
  href,
  rawHref,
  children,
}: {
  href: string;
  rawHref: string;
  children: ReactNode;
}) {
  const isActive = useIsActiveNav(rawHref);
  return (
    <Link
      href={href}
      className={`luxury-nav-link shrink-0 whitespace-nowrap${isActive ? " is-active" : ""}`}
    >
      {children}
    </Link>
  );
}

export function SiteShell({
  initialLocale,
  restaurant,
  announcements = [],
  children,
}: SiteShellProps) {
  const locale = useLocale(initialLocale);
  const copy = publicCopy[locale];
  const themeStyle = {
    "--tenant-bg": restaurant.theme.background,
    "--tenant-card": restaurant.theme.card,
    "--tenant-card-soft": restaurant.theme.cardSoft,
    "--tenant-text": restaurant.theme.text,
    "--tenant-muted": restaurant.theme.muted,
    "--tenant-accent": restaurant.theme.accent,
    "--tenant-accent-strong": restaurant.theme.accentStrong,
    "--tenant-border": restaurant.theme.border,
    "--tenant-glow": restaurant.theme.glow,
  } as CSSProperties;
  const initials = restaurant.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  const announcement = announcements[0];
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = mobileNavOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  return (
    <div
      className="luxury-shell min-h-screen bg-[var(--tenant-bg)] text-[var(--tenant-text)]"
      style={themeStyle}
    >
      {announcement ? (
        <div className="luxury-topbar">
          <div className="container-shell flex flex-col gap-2 py-2.5 text-xs md:flex-row md:items-center md:justify-between">
            <p>
              <span className="text-[var(--tenant-accent-strong)]">
                {translateContent(announcement.title, locale)}
              </span>
              <span className="px-1 text-white/32">/</span>
              {translateContent(announcement.body, locale)}
            </p>
            {announcement.ctaLabel && announcement.ctaHref ? (
              <Link
                href={localeHref(announcement.ctaHref, locale)}
                className="text-[var(--tenant-accent-strong)] transition hover:text-white"
              >
                {translateContent(announcement.ctaLabel, locale)}
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <header className="luxury-header sticky top-0 z-40">
        <div className="container-shell flex items-center justify-between gap-4 py-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Link href={localeHref("/", locale)} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded border border-white/16 font-serif text-sm text-[var(--tenant-accent-strong)]">
              {initials}
            </span>
            <span>
              <span className="block font-serif text-xl text-white leading-tight">
                {restaurant.name}
              </span>
              <span className="block text-[0.68rem] text-white/38 leading-tight mt-0.5">
                {copy.shell.subtitle}
              </span>
            </span>
          </Link>

          <nav className="hidden lg:flex lg:justify-center lg:gap-6">
            {navKeys.map(([key, href]) => (
              <NavLink key={href} href={localeHref(href, locale)} rawHref={href}>
                {copy.shell.nav[key]}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-3">
            <LanguageSwitcher locale={locale} />
            {/* order-online butonu şimdilik gizli */}
            {false && (
              <Link
                href={localeHref("/order-online", locale)}
                className="luxury-button luxury-button-muted hidden lg:inline-flex"
              >
                <ShoppingBag className="h-4 w-4" />
                {copy.shell.order}
              </Link>
            )}
            <Link
              href={localeHref("/reservation", locale)}
              className="luxury-button luxury-button-primary hidden lg:inline-flex"
            >
              <CalendarCheck className="h-4 w-4" />
              {copy.shell.reserveTable}
            </Link>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded border border-white/18 text-white lg:hidden"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <div className="lg:hidden border-t border-white/10 bg-[var(--tenant-bg)]">
            <nav className="container-shell flex flex-col gap-1 py-4">
              {navKeys.map(([key, href]) => (
                <Link
                  key={href}
                  href={localeHref(href, locale)}
                  className="luxury-nav-link block py-2 text-base"
                  onClick={() => setMobileNavOpen(false)}
                >
                  {copy.shell.nav[key]}
                </Link>
              ))}
              {/* order-online mobil linki şimdilik gizli */}
              {false && (
                <Link
                  href={localeHref("/order-online", locale)}
                  className="luxury-button luxury-button-muted mt-3 self-start"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {copy.shell.order}
                </Link>
              )}
              <Link
                href={localeHref("/reservation", locale)}
                className="luxury-button luxury-button-primary mt-3 self-start"
                onClick={() => setMobileNavOpen(false)}
              >
                <CalendarCheck className="h-4 w-4" />
                {copy.shell.reserveTable}
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <main>{children}</main>

      <footer className="border-t border-white/10">
        <div className="container-shell py-12">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4">
              <h2 className="font-serif text-3xl text-white">{restaurant.name}</h2>
              <p className="text-sm leading-7 text-white/58">
                {translateContent(restaurant.tagline, locale)}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link href={localeHref("/reservation", locale)} className="luxury-button luxury-button-primary">
                  <CalendarCheck className="h-3.5 w-3.5" />
                  {copy.shell.reserveTable}
                </Link>
                <Link href={localeHref("/menu", locale)} className="luxury-button luxury-button-muted">
                  {copy.shell.reviewMenu}
                </Link>
              </div>
            </div>

            <div className="space-y-3 text-sm text-white/60">
              <p className="eyebrow">{copy.shell.address}</p>
              <p className="leading-6">{restaurant.address}</p>
              <p>{restaurant.phone}</p>
              <p>{restaurant.email}</p>
            </div>

            <div className="space-y-3 text-sm text-white/60">
              <p className="eyebrow">{copy.shell.hours}</p>
              {restaurant.hours.map((entry) => (
                <div key={entry.day} className="flex items-center justify-between gap-4 border-b border-white/6 pb-1.5">
                  <span>{translateContent(entry.day, locale)}</span>
                  <span className="font-mono text-xs">{entry.open} – {entry.close}</span>
                </div>
              ))}
              <p className="pt-1 text-xs text-white/30">
                {copy.shell.updated} {formatDateLocalized(new Date(), locale)}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
