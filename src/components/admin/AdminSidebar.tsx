"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ExternalLink, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { StaffProfile } from "@/lib/auth";

type Props = {
  profile: StaffProfile;
  email: string | null;
  pendingComments: number;
  newMessages: number;
};

type NavItem = {
  href: string;
  label: string;
  adminOnly?: boolean;
};

export function AdminSidebar({
  profile,
  email,
  pendingComments,
  newMessages,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isAdmin = profile.role === "admin";

  const navItems: NavItem[] = [
    { href: "/admin", label: "Overview & Antrean" },
    { href: "/admin/konten", label: "Konten Halaman (ID/EN)", adminOnly: true },
    { href: "/admin/portofolio", label: "Portofolio", adminOnly: true },
    { href: "/admin/artikel", label: "Artikel Digital" },
    {
      href: "/admin/komentar",
      label:
        pendingComments > 0
          ? `Moderasi Komentar (${pendingComments})`
          : "Moderasi Komentar",
    },
    {
      href: "/admin/inbox",
      label: newMessages > 0 ? `Inbox Kontak (${newMessages})` : "Inbox Kontak",
      adminOnly: true,
    },
    {
      href: "/admin/pengguna",
      label: "Pengguna & Pengaturan",
      adminOnly: true,
    },
  ].filter((item) => !item.adminOnly || isAdmin);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-sh-dark px-4 py-6 text-sh-white">
      <div className="flex flex-col gap-6">
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-1"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/logo-mark.png"
            alt="SobatHemat"
            className="h-6 w-[22px] object-contain"
          />
          <span className="text-[16px] font-bold tracking-tight text-sh-white">
            SobatHemat CMS
          </span>
        </Link>

        <nav aria-label="Navigasi CMS" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-[4px] px-3 py-2.5 text-[13px] transition-colors ${
                  isActive
                    ? "bg-sh-dark-subtle font-semibold text-sh-white"
                    : "font-medium text-sh-light-muted hover:bg-sh-dark-surface hover:text-sh-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-3 border-t border-sh-dark-border pt-4">
        <div className="px-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[13px] font-semibold text-sh-white">
              {profile.full_name}
            </p>
            <span
              className={`shrink-0 rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                isAdmin
                  ? "bg-sh-purple/25 text-sh-purple-light"
                  : "bg-sh-emerald/25 text-sh-emerald-light"
              }`}
            >
              {profile.role}
            </span>
          </div>
          {email && (
            <p className="truncate text-[11px] text-sh-light-muted mt-0.5">
              {email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-[4px] px-2.5 py-1.5 text-[12px] font-medium text-sh-light-muted hover:bg-sh-dark-surface hover:text-sh-white transition-colors"
          >
            <span>Lihat Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex items-center justify-between rounded-[4px] px-2.5 py-1.5 text-[12px] font-medium text-sh-light-muted hover:bg-sh-dark-surface hover:text-sh-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <span>{signingOut ? "Keluar..." : "Keluar"}</span>
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-sh-dark-border bg-sh-dark px-4 py-3 text-sh-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/logo-mark.png"
            alt="SobatHemat"
            className="h-5 w-5 object-contain"
          />
          <span className="text-[15px] font-bold">SobatHemat CMS</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="rounded-[4px] p-1.5 text-sh-light-muted hover:bg-sh-dark-surface hover:text-sh-white"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-[248px] h-full shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[248px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>
    </>
  );
}
