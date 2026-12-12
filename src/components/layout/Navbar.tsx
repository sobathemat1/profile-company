"use client";

import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

type NavbarProps = {
  locale: Locale;
};

const NAV_ITEMS = [
  { href: "/#layanan", label: { id: "Layanan", en: "Services" } },
  { href: "/portofolio", label: { id: "Portofolio", en: "Portfolio" } },
  { href: "/about", label: { id: "Tentang Kami", en: "About Us" } },
  { href: "/artikel", label: { id: "Artikel", en: "Articles" } },
  { href: "/#kontak", label: { id: "Kontak", en: "Contact" } },
];

export function Navbar({ locale }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-sh-dark-border bg-sh-dark/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logos/logo-mark.png"
            alt="SobatHemat.id"
            width={26}
            height={28}
            priority
          />
          <span className="text-base font-bold tracking-tight text-sh-white">
            SobatHemat.id
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href !== "/#layanan" &&
              item.href !== "/#kontak" &&
              pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? "font-semibold text-sh-white"
                    : "text-sh-light-muted hover:text-sh-white"
                }`}
              >
                {item.label[locale]}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center rounded border border-sh-dark-border bg-sh-dark-elevated p-1 font-mono text-xs">
            <Link
              href={pathname || "/"}
              locale="id"
              className={`rounded-xs px-2 py-1 transition-colors ${
                locale === "id"
                  ? "bg-sh-dark-subtle font-bold text-sh-white"
                  : "text-sh-light-muted hover:text-sh-white"
              }`}
            >
              ID
            </Link>
            <Link
              href={pathname || "/"}
              locale="en"
              className={`rounded-xs px-2 py-1 transition-colors ${
                locale === "en"
                  ? "bg-sh-dark-subtle font-bold text-sh-white"
                  : "text-sh-light-muted hover:text-sh-white"
              }`}
            >
              EN
            </Link>
          </div>
          <Link
            href="/#kontak"
            className="inline-flex h-10 items-center justify-center rounded bg-sh-white px-4 text-sm font-semibold text-sh-ink transition-colors hover:bg-sh-lavender"
          >
            {locale === "id" ? "Konsultasi Gratis" : "Free Consultation"}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded border border-sh-dark-border text-sh-white md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-sh-dark-border bg-sh-dark px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-sh-light-muted hover:text-sh-white"
              >
                {item.label[locale]}
              </Link>
            ))}
            <div className="flex items-center justify-between border-t border-sh-dark-border pt-3">
              <div className="flex items-center gap-1 rounded border border-sh-dark-border bg-sh-dark-elevated p-1 font-mono text-xs">
                <Link
                  href={pathname || "/"}
                  locale="id"
                  className={`rounded-xs px-2.5 py-1 ${
                    locale === "id"
                      ? "bg-sh-dark-subtle font-bold text-sh-white"
                      : "text-sh-light-muted"
                  }`}
                >
                  ID
                </Link>
                <Link
                  href={pathname || "/"}
                  locale="en"
                  className={`rounded-xs px-2.5 py-1 ${
                    locale === "en"
                      ? "bg-sh-dark-subtle font-bold text-sh-white"
                      : "text-sh-light-muted"
                  }`}
                >
                  EN
                </Link>
              </div>
              <Link
                href="/#kontak"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 items-center justify-center rounded bg-sh-white px-4 text-xs font-semibold text-sh-ink"
              >
                {locale === "id" ? "Konsultasi Gratis" : "Free Consultation"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
