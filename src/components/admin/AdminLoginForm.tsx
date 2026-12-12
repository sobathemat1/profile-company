"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  initialError?: string;
  nextPath?: string;
  isConfigured: boolean;
};

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized:
    "Akun ini belum terdaftar sebagai Admin/Editor aktif. Hubungi Admin untuk undangan akses.",
  supabase_not_configured:
    "Variabel lingkungan Supabase belum dikonfigurasi di .env.local.",
  auth_callback_failed:
    "Verifikasi login gagal atau kedaluwarsa. Silakan coba masuk kembali.",
  forbidden:
    "Anda tidak memiliki izin untuk mengakses halaman tersebut.",
};

export function AdminLoginForm({
  initialError,
  nextPath = "/admin",
  isConfigured,
}: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialError ? ERROR_MESSAGES[initialError] ?? initialError : null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!isConfigured) {
      setErrorMsg(ERROR_MESSAGES.supabase_not_configured);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      const target =
        nextPath.startsWith("/admin") || nextPath.startsWith("/oauth")
          ? nextPath
          : "/admin";
      router.push(target);
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal masuk ke dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!isConfigured) {
      setErrorMsg(ERROR_MESSAGES.supabase_not_configured);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/admin`;
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo }
      );

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setSuccessMsg(
        "Tautan reset password telah dikirim jika email terdaftar. Periksa kotak masuk Anda."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim tautan reset."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    if (!isConfigured) {
      setErrorMsg(ERROR_MESSAGES.supabase_not_configured);
      return;
    }

    setOauthLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createClient();
      const target =
        nextPath.startsWith("/admin") || nextPath.startsWith("/oauth")
          ? nextPath
          : "/admin";
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        target
      )}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });

      if (error) {
        setErrorMsg(error.message);
        setOauthLoading(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal terhubung ke Google."
      );
      setOauthLoading(false);
    }
  }

  async function handleSignOutUnauthorized() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setErrorMsg(null);
    router.replace("/admin/login");
    router.refresh();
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

      <div className="w-full max-w-[440px] bg-sh-white border border-sh-border-strong rounded-[8px] p-7 sm:p-9 shadow-[0_6px_20px_0_rgba(23,18,33,0.06)] flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[22px] font-bold tracking-[-0.44px] text-sh-ink leading-tight">
            {mode === "login" ? "Masuk ke CMS" : "Reset Password"}
          </h1>
          <p className="text-[14px] text-sh-muted">
            {mode === "login"
              ? "Gunakan akun undangan Admin atau Editor."
              : "Masukkan email kerja untuk menerima tautan reset password."}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#991b1b] flex flex-col gap-2"
          >
            <span>{errorMsg}</span>
            {initialError === "unauthorized" && (
              <button
                type="button"
                onClick={handleSignOutUnauthorized}
                className="self-start text-[12px] font-semibold underline hover:no-underline cursor-pointer"
              >
                Keluar dari akun saat ini
              </button>
            )}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="rounded-[4px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2.5 text-[13px] text-[#166534]"
          >
            {successMsg}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="text-[13px] font-semibold text-sh-ink"
              >
                Email Kerja
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@sobathemat.id"
                className="h-[42px] w-full rounded-[4px] border border-sh-border-strong bg-sh-white px-3.5 text-[14px] text-sh-ink placeholder:text-sh-muted/70 focus:outline-none focus:border-sh-purple focus:ring-2 focus:ring-sh-purple/15 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="text-[13px] font-semibold text-sh-ink"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-[12px] font-semibold text-sh-purple hover:underline cursor-pointer"
                >
                  Lupa password?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="h-[42px] w-full rounded-[4px] border border-sh-border-strong bg-sh-white px-3.5 text-[14px] text-sh-ink placeholder:text-sh-muted/70 focus:outline-none focus:border-sh-purple focus:ring-2 focus:ring-sh-purple/15 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading || oauthLoading}
              className="mt-1 h-[44px] w-full rounded-[4px] bg-sh-dark text-sh-white text-[14px] font-semibold hover:bg-sh-dark-elevated disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Memproses..." : "Masuk ke Dashboard"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-email"
                className="text-[13px] font-semibold text-sh-ink"
              >
                Email Kerja
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@sobathemat.id"
                className="h-[42px] w-full rounded-[4px] border border-sh-border-strong bg-sh-white px-3.5 text-[14px] text-sh-ink placeholder:text-sh-muted/70 focus:outline-none focus:border-sh-purple focus:ring-2 focus:ring-sh-purple/15 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-[44px] w-full rounded-[4px] bg-sh-dark text-sh-white text-[14px] font-semibold hover:bg-sh-dark-elevated disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Mengirim..." : "Kirim Tautan Reset"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="text-[13px] font-semibold text-sh-purple hover:underline self-center cursor-pointer"
            >
              ← Kembali ke form masuk
            </button>
          </form>
        )}

        <div className="flex items-center gap-3 py-0.5">
          <div className="h-px flex-1 bg-sh-border" />
          <span className="text-[12px] font-medium text-sh-muted">atau</span>
          <div className="h-px flex-1 bg-sh-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || oauthLoading}
          className="h-[44px] w-full rounded-[4px] bg-sh-white border border-sh-border-strong flex items-center justify-center gap-2.5 text-[14px] font-semibold text-sh-ink hover:bg-sh-pajamas disabled:opacity-60 transition-colors cursor-pointer"
        >
          <span className="font-mono font-bold text-[15px] text-sh-purple">
            G
          </span>
          <span>
            {oauthLoading ? "Menghubungkan..." : "Lanjutkan dengan Google"}
          </span>
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-[12px] text-sh-muted">
          Akses khusus tim internal — tidak ada pendaftaran publik.
        </p>
        <Link
          href="/"
          className="text-[13px] font-semibold text-sh-purple hover:underline"
        >
          ← Kembali ke SobatHemat.id
        </Link>
      </div>
    </div>
  );
}
