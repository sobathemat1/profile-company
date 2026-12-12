"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { StaffRole } from "@/lib/auth";

export type UserProfileRow = {
  id: string;
  full_name: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
};

type Props = {
  initialUsers: UserProfileRow[];
  currentUserId: string;
  serviceRoleReady: boolean;
};

export function UserManagementClient({
  initialUsers,
  currentUserId,
  serviceRoleReady,
}: Props) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("editor");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, email, role }),
      });
      const json = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal mengirim undangan.",
        });
        return;
      }

      if (json.profile) {
        setUsers((prev) => [json.profile, ...prev]);
      }
      setFullName("");
      setEmail("");
      setRole("editor");
      setFeedback({
        type: "success",
        message: "Undangan berhasil dikirim via email.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat mengirim undangan.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(
    id: string,
    payload: { role?: StaffRole; is_active?: boolean }
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const json = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal memperbarui pengguna.",
        });
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...payload } : u))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-[1000px]">
      <div className="border-b border-sh-border-strong pb-4">
        <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
          Pengguna &amp; Pengaturan Akses
        </h1>
        <p className="text-[13px] text-sh-muted mt-1">
          Undang anggota tim internal (Admin atau Editor) dan kelola status
          aktif akun.
        </p>
      </div>

      {!serviceRoleReady && (
        <div className="rounded-[4px] border border-[#fcd34d] bg-[#fffbeb] px-4 py-3 text-[13px] text-[#92400e]">
          <span className="font-semibold">Info Setup:</span>{" "}
          <code className="font-mono text-[12px]">
            SUPABASE_SERVICE_ROLE_KEY
          </code>{" "}
          belum diisi di <code className="font-mono text-[12px]">.env.local</code>
          . Tambahkan key tersebut agar fitur undang email otomatis aktif, atau
          buat user langsung dari Supabase Auth Dashboard.
        </div>
      )}

      {feedback && (
        <div
          role="alert"
          className={`rounded-[4px] border px-4 py-3 text-[13px] ${
            feedback.type === "error"
              ? "border-[#fca5a5] bg-[#fef2f2] text-[#991b1b]"
              : "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Invite Form */}
      <form
        onSubmit={handleInvite}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <h2 className="text-[15px] font-bold text-sh-ink">
          Undang Pengguna Baru
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="invite-name"
              className="text-[12px] font-semibold text-sh-ink"
            >
              Nama Lengkap
            </label>
            <input
              id="invite-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nadia Kusuma"
              className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px] text-sh-ink focus:outline-none focus:border-sh-purple"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="invite-email"
              className="text-[12px] font-semibold text-sh-ink"
            >
              Email Kerja
            </label>
            <input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nadia@sobathemat.id"
              className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px] text-sh-ink focus:outline-none focus:border-sh-purple"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="invite-role"
              className="text-[12px] font-semibold text-sh-ink"
            >
              Role Akses
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="h-[38px] rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[13px] text-sh-ink focus:outline-none focus:border-sh-purple"
            >
              <option value="editor">Editor (Artikel &amp; Komentar)</option>
              <option value="admin">Admin (Akses Penuh)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !serviceRoleReady}
            className="h-[38px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white hover:opacity-95 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {submitting ? "Mengirim..." : "Kirim Undangan"}
          </button>
        </div>
      </form>

      {/* Users Table */}
      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-sh-ink">
          Daftar Tim CMS ({users.length})
        </h2>

        {users.length === 0 ? (
          <p className="text-[13px] text-sh-muted py-4 text-center">
            Belum ada profil tim terdaftar.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {users.map((user) => {
              const isSelf = user.id === currentUserId;
              const isBusy = busyId === user.id;

              return (
                <div
                  key={user.id}
                  className="bg-sh-pajamas border border-sh-border rounded-[4px] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-sh-ink">
                        {user.full_name}
                      </span>
                      {isSelf && (
                        <span className="rounded-[4px] bg-[#ede9fe] px-1.5 py-0.5 font-mono text-[10px] font-bold text-sh-purple">
                          ANDA
                        </span>
                      )}
                      {!user.is_active && (
                        <span className="rounded-[4px] bg-[#fee2e2] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#991b1b]">
                          NONAKTIF
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-sh-muted">
                      ID: {user.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Role untuk ${user.full_name}`}
                      value={user.role}
                      disabled={isBusy || isSelf}
                      onChange={(e) =>
                        handleUpdate(user.id, {
                          role: e.target.value as StaffRole,
                        })
                      }
                      className="h-[32px] rounded-[4px] border border-sh-border-strong bg-sh-white px-2.5 text-[12px] font-medium text-sh-ink disabled:opacity-60"
                    >
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                    </select>

                    <button
                      type="button"
                      disabled={isBusy || isSelf}
                      onClick={() =>
                        handleUpdate(user.id, { is_active: !user.is_active })
                      }
                      className="h-[32px] rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-ink hover:bg-sh-pajamas disabled:opacity-50 cursor-pointer"
                    >
                      {user.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
