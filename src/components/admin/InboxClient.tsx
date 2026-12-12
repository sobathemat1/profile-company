"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageCircle, CheckCircle2, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type InboxMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string | null;
  message: string;
  status: "new" | "read" | "followed_up";
  created_at: string;
};

const BADGE_MAP: Record<
  InboxMessageRow["status"],
  { label: string; cls: string }
> = {
  new: { label: "BARU", cls: "bg-[#fef3c7] text-[#b45309]" },
  read: { label: "DIBACA", cls: "bg-[#ede9fe] text-sh-purple" },
  followed_up: { label: "DITINDAKLANJUTI", cls: "bg-[#dcfce7] text-sh-emerald" },
};

function formatWaPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function InboxClient({
  initialMessages,
}: {
  initialMessages: InboxMessageRow[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState<"all" | InboxMessageRow["status"]>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(id: string, status: InboxMessageRow["status"]) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("contact_messages")
        .update({ status })
        .eq("id", id);

      if (!error) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status } : m))
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  const visible =
    filter === "all"
      ? messages
      : messages.filter((m) => m.status === filter);

  return (
    <div className="flex flex-col gap-6 max-w-[1000px]">
      <div className="border-b border-sh-border-strong pb-4">
        <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
          Inbox Pesan Kontak
        </h1>
        <p className="text-[13px] text-sh-muted mt-1">
          Kelola lead masuk dari form kontak dan balas cepat melalui WhatsApp
          atau email.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "Semua"],
            ["new", "Baru"],
            ["read", "Dibaca"],
            ["followed_up", "Ditindaklanjuti"],
          ] as const
        ).map(([key, label]) => {
          const count =
            key === "all"
              ? messages.length
              : messages.filter((m) => m.status === key).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`h-[34px] rounded-[4px] px-3.5 text-[13px] font-semibold cursor-pointer ${
                filter === key
                  ? "bg-sh-dark text-sh-white"
                  : "bg-sh-white border border-sh-border-strong text-sh-muted hover:text-sh-ink"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-8 text-center text-[13px] text-sh-muted">
          Belum ada pesan pada filter ini.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((msg) => {
            const badge = BADGE_MAP[msg.status];
            const isBusy = busyId === msg.id;
            const waPhone = formatWaPhone(msg.phone);
            const waText = encodeURIComponent(
              `Halo ${msg.name}, terima kasih telah menghubungi SobatHemat.id mengenai ${msg.service ?? "layanan kami"}.`
            );

            return (
              <div
                key={msg.id}
                className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-bold text-sh-ink">
                        {msg.name}
                      </span>
                      {msg.service && (
                        <span className="rounded bg-sh-lavender px-2 py-0.5 font-mono text-[11px] font-semibold text-sh-purple">
                          {msg.service}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-sh-muted mt-0.5">
                      {msg.email} · {msg.phone}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-sh-muted">
                      {new Date(msg.created_at).toLocaleString("id-ID")}
                    </span>
                    <span
                      className={`rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-bold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>

                <p className="rounded-[4px] border border-sh-border bg-sh-pajamas p-3.5 text-[13px] leading-relaxed text-sh-ink">
                  {msg.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://wa.me/${waPhone}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[32px] items-center gap-1.5 rounded-[4px] bg-sh-emerald px-3 text-[12px] font-semibold text-sh-white hover:opacity-90"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Balas WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent(
                        `Re: Konsultasi ${msg.service ?? "SobatHemat.id"}`
                      )}`}
                      className="inline-flex h-[32px] items-center gap-1.5 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-ink hover:bg-sh-pajamas"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Balas Email</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    {msg.status === "new" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateStatus(msg.id, "read")}
                        className="inline-flex h-[32px] items-center gap-1 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-purple hover:bg-sh-lavender disabled:opacity-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Tandai Dibaca</span>
                      </button>
                    )}
                    {msg.status !== "followed_up" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateStatus(msg.id, "followed_up")}
                        className="inline-flex h-[32px] items-center gap-1 rounded-[4px] bg-sh-dark px-3 text-[12px] font-semibold text-sh-white hover:bg-sh-purple disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Ditindaklanjuti</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
