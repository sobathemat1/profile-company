"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldAlert, Trash2, Reply } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/revalidate";

export type AdminCommentRow = {
  id: string;
  article_id: string;
  parent_id: string | null;
  name: string;
  email: string;
  body: string;
  status: "pending" | "approved" | "spam";
  is_staff_reply: boolean;
  created_at: string;
};

const STATUS_BADGE: Record<
  AdminCommentRow["status"],
  { label: string; cls: string }
> = {
  pending: { label: "MENUNGGU", cls: "bg-[#fef3c7] text-[#b45309]" },
  approved: { label: "DISETUJUI", cls: "bg-[#dcfce7] text-sh-emerald" },
  spam: { label: "SPAM", cls: "bg-[#fee2e2] text-[#991b1b]" },
};

export function CommentModerationClient({
  initialComments,
  staffName,
  staffEmail,
}: {
  initialComments: AdminCommentRow[];
  staffName: string;
  staffEmail: string;
}) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [filter, setFilter] = useState<"all" | AdminCommentRow["status"]>(
    "pending"
  );
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(id: string, status: AdminCommentRow["status"]) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("comments")
        .update({ status })
        .eq("id", id);

      if (!error) {
        setComments((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status } : c))
        );
        await triggerRevalidate(["/id/artikel", "/en/artikel"]);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("comments").delete().eq("id", id);
      if (!error) {
        setComments((prev) => prev.filter((c) => c.id !== id));
        await triggerRevalidate(["/id/artikel", "/en/artikel"]);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleReply(parent: AdminCommentRow) {
    if (!replyBody.trim()) return;
    setBusyId(parent.id);
    try {
      const supabase = createClient();
      // Ensure parent is approved when staff replies
      if (parent.status !== "approved") {
        await supabase
          .from("comments")
          .update({ status: "approved" })
          .eq("id", parent.id);
      }

      const { data, error } = await supabase
        .from("comments")
        .insert({
          article_id: parent.article_id,
          parent_id: parent.id,
          name: staffName,
          email: staffEmail,
          body: replyBody.trim(),
          status: "approved",
          is_staff_reply: true,
        })
        .select()
        .single();

      if (!error && data) {
        setComments((prev) => [
          data as AdminCommentRow,
          ...prev.map((c) =>
            c.id === parent.id ? { ...c, status: "approved" as const } : c
          ),
        ]);
        setReplyingId(null);
        setReplyBody("");
        await triggerRevalidate(["/id/artikel", "/en/artikel"]);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  const visible =
    filter === "all"
      ? comments
      : comments.filter((c) => c.status === filter);

  return (
    <div className="flex flex-col gap-6 max-w-[1000px]">
      <div className="border-b border-sh-border-strong pb-4">
        <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
          Moderasi Komentar
        </h1>
        <p className="text-[13px] text-sh-muted mt-1">
          Setujui, tandai spam, hapus, atau balas komentar sebagai Tim
          SobatHemat.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["pending", "Menunggu"],
            ["approved", "Disetujui"],
            ["spam", "Spam"],
            ["all", "Semua"],
          ] as const
        ).map(([key, label]) => {
          const count =
            key === "all"
              ? comments.length
              : comments.filter((c) => c.status === key).length;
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
          Tidak ada komentar pada filter ini.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((c) => {
            const badge = STATUS_BADGE[c.status];
            const isBusy = busyId === c.id;
            const dateStr = new Date(c.created_at).toLocaleString("id-ID");

            return (
              <div
                key={c.id}
                className="bg-sh-white border border-sh-border-strong rounded-[6px] p-4 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-bold text-sh-ink">
                      {c.name}
                    </span>
                    <span className="text-[12px] text-sh-muted">
                      ({c.email})
                    </span>
                    {c.is_staff_reply && (
                      <span className="rounded bg-sh-purple px-1.5 py-0.5 font-mono text-[10px] font-bold text-sh-white">
                        TIM SOBATHEMAT
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-sh-muted">{dateStr}</span>
                    <span
                      className={`rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-bold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>

                <p className="text-[13px] leading-relaxed text-sh-ink bg-sh-pajamas border border-sh-border rounded-[4px] p-3">
                  {c.body}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {c.status !== "approved" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateStatus(c.id, "approved")}
                      className="inline-flex h-[30px] items-center gap-1 rounded-[4px] bg-sh-emerald px-3 text-[12px] font-semibold text-sh-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Setujui</span>
                    </button>
                  )}
                  {c.status !== "spam" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateStatus(c.id, "spam")}
                      className="inline-flex h-[30px] items-center gap-1 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-muted hover:text-sh-ink disabled:opacity-50 cursor-pointer"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Spam</span>
                    </button>
                  )}
                  {!c.parent_id && (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(replyingId === c.id ? null : c.id);
                        setReplyBody("");
                      }}
                      className="inline-flex h-[30px] items-center gap-1 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-purple hover:bg-sh-lavender cursor-pointer"
                    >
                      <Reply className="h-3.5 w-3.5" />
                      <span>Balas</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(c.id)}
                    className="inline-flex h-[30px] items-center gap-1 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-[#b91c1c] hover:bg-[#fef2f2] disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>

                {replyingId === c.id && (
                  <div className="flex flex-col gap-2 border-t border-sh-border pt-3">
                    <textarea
                      rows={2}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={`Balas sebagai ${staffName} (TIM SOBATHEMAT)...`}
                      className="rounded-[4px] border border-sh-border-strong p-2.5 text-[13px]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingId(null)}
                        className="h-[30px] px-3 text-[12px] font-semibold text-sh-muted cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || !replyBody.trim()}
                        onClick={() => handleReply(c)}
                        className="h-[30px] rounded-[4px] bg-sh-purple px-3.5 text-[12px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
                      >
                        Kirim Balasan
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
