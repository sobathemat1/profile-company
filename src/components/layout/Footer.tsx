import Image from "next/image";
import NextLink from "next/link";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="border-t border-sh-dark-border bg-sh-dark text-sh-white">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/logos/logo-mark.png"
                alt="SobatHemat.id"
                width={26}
                height={28}
              />
              <span className="text-base font-bold tracking-tight text-sh-white">
                SobatHemat.id
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-sh-light-muted">
              {locale === "id"
                ? "Agency IT & manajemen konten digital untuk UMKM dan startup Indonesia."
                : "IT agency & digital content management for growing SMBs and startups."}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-sh-white">
              {locale === "id" ? "Layanan" : "Services"}
            </h3>
            <ul className="space-y-2 text-sm text-sh-light-muted">
              <li>
                <Link href="/#layanan" className="hover:text-sh-white">
                  {locale === "id" ? "Pembuatan Website" : "Web Development"}
                </Link>
              </li>
              <li>
                <Link href="/#layanan" className="hover:text-sh-white">
                  {locale === "id" ? "Konsultasi IT" : "IT Consulting"}
                </Link>
              </li>
              <li>
                <Link href="/#layanan" className="hover:text-sh-white">
                  {locale === "id" ? "Manajemen Sosmed" : "Social Media"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-sh-white">
              {locale === "id" ? "Perusahaan" : "Company"}
            </h3>
            <ul className="space-y-2 text-sm text-sh-light-muted">
              <li>
                <Link href="/about" className="hover:text-sh-white">
                  {locale === "id" ? "Tentang Kami" : "About Us"}
                </Link>
              </li>
              <li>
                <Link href="/portofolio" className="hover:text-sh-white">
                  {locale === "id" ? "Portofolio" : "Portfolio"}
                </Link>
              </li>
              <li>
                <Link href="/artikel" className="hover:text-sh-white">
                  {locale === "id" ? "Artikel Digital" : "Articles"}
                </Link>
              </li>
              <li>
                <Link href="/#kontak" className="hover:text-sh-white">
                  {locale === "id" ? "Kontak" : "Contact"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-sh-white">CMS</h3>
            <ul className="space-y-2 text-sm text-sh-light-muted">
              <li>
                <NextLink href="/admin/login" className="hover:text-sh-white">
                  {locale === "id" ? "Login Admin CMS" : "Admin CMS Login"}
                </NextLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-sh-dark-border pt-6 font-mono text-xs text-sh-light-muted sm:flex-row">
          <span>© 2026 SobatHemat.id</span>
          <span>Next.js · Supabase · Free-Tier Architecture</span>
        </div>
      </div>
    </footer>
  );
}
