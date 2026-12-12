"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  authorizationId?: string;
  clientName: string;
  clientUri?: string;
  redirectUri?: string;
  scopes: string[];
  userEmail?: string | null;
  isPreview?: boolean;
  errorMessage?: string;
};

export function OAuthConsentCard({
  authorizationId,
  clientName,
  clientUri,
  redirectUri,
  scopes,
  userEmail,
  isPreview = false,
  errorMessage,
}: Props) {
  const [busy, setBusy] = useState<"approve" | "deny" | null>(null);
  const [error, setError] = useState<string | null>(errorMessage ?? null);

  async function handleDecision(decision: "approve" | "deny") {
    if (!authorizationId || isPreview) return;
    setBusy(decision);
    setError(null);

    try {
      const supabase = createClient();
      const result =
        decision === "approve"
          ? await supabase.auth.oauth.approveAuthorization(authorizationId, {
              skipBrowserRedirect: true,
            })
          : await supabase.auth.oauth.denyAuthorization(authorizationId, {
              skipBrowserRedirect: true,
            });

      if (result.error) {
        setError(result.error.message);
        setBusy(null);
        return;
      }

      if (result.data?.redirect_url) {
        window.location.href = result.data.redirect_url;
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memproses persetujuan OAuth."
      );
      setBusy(null);
    }
  }

  return (
    <div className="min-h-screen bg-sh-pajamas flex flex-col items-center justify-center px-6 py-12 gap-6">
      <Link href="/" className="block w-[168px] h-[52px] relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/logo-horizontal.png"
          alt="SobatHemat.id"
          className="w-full h-full object-contain"
        />
      </Link>

      <div className="w-full max-w-[460px] bg-sh-white border border-sh-border-strong rounded-[8px] p-7 sm:p-9 shadow-[0_6px_20px_0_rgba(23,18,33,0.06)] flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-[6px] bg-sh-lavender border border-sh-border flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5 text-sh-purple" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-[20px] font-bold tracking-[-0.4px] text-sh-ink leading-tight">
              Otorisasi Akses Aplikasi
            </h1>
            <p className="text-[13px] text-sh-muted">
              <span className="font-semibold text-sh-ink">{clientName}</span>{" "}
              meminta izin untuk mengakses akun Anda.
            </p>
          </div>
        </div>

        {isPreview && (
          <div className="rounded-[4px] border border-[#ddd6fe] bg-sh-lavender px-3.5 py-2.5 text-[12px] text-sh-ink">
            <span className="font-mono font-bold text-sh-purple mr-1.5">
              PREVIEW
            </span>
            Halaman konsen OAuth aktif. Parameter{" "}
            <code className="font-mono">authorization_id</code> akan diisi
            otomatis oleh Supabase OAuth Server saat alur otorisasi dimulai.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#991b1b]"
          >
            {error}
          </div>
        )}

        <div className="rounded-[6px] border border-sh-border bg-sh-pajamas p-4 flex flex-col gap-3">
          {userEmail && (
            <div className="flex items-center justify-between text-[12px] border-b border-sh-border pb-2.5">
              <span className="text-sh-muted">Masuk sebagai</span>
              <span className="font-semibold text-sh-ink">{userEmail}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sh-muted">
              Izin yang diminta (Scopes)
            </span>
            {scopes.length === 0 ? (
              <p className="text-[13px] text-sh-muted">
                Akses profil dasar (openid)
              </p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {scopes.map((scope) => (
                  <li
                    key={scope}
                    className="rounded-[4px] bg-sh-white border border-sh-border-strong px-2 py-0.5 font-mono text-[11px] font-semibold text-sh-ink"
                  >
                    {scope}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {(clientUri || redirectUri) && (
            <div className="flex flex-col gap-1 border-t border-sh-border pt-2.5 text-[11px] text-sh-muted">
              {clientUri && (
                <p className="truncate">
                  Situs Aplikasi:{" "}
                  <span className="font-mono text-sh-ink">{clientUri}</span>
                </p>
              )}
              {redirectUri && (
                <p className="truncate">
                  Redirect URI:{" "}
                  <span className="font-mono text-sh-ink">{redirectUri}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={Boolean(busy) || isPreview || !authorizationId}
            onClick={() => handleDecision("deny")}
            className="h-[42px] flex-1 rounded-[4px] bg-sh-white border border-sh-border-strong text-[13px] font-semibold text-sh-ink hover:bg-sh-pajamas disabled:opacity-50 transition-colors cursor-pointer"
          >
            {busy === "deny" ? "Menolak..." : "Tolak"}
          </button>
          <button
            type="button"
            disabled={Boolean(busy) || isPreview || !authorizationId}
            onClick={() => handleDecision("approve")}
            className="h-[42px] flex-1 rounded-[4px] bg-sh-dark text-[13px] font-semibold text-sh-white hover:bg-sh-dark-elevated disabled:opacity-50 transition-colors cursor-pointer"
          >
            {busy === "approve" ? "Menyetujui..." : "Setujui Akses"}
          </button>
        </div>
      </div>

      <Link
        href="/"
        className="text-[13px] font-semibold text-sh-purple hover:underline"
      >
        ← Kembali ke SobatHemat.id
      </Link>
    </div>
  );
}
