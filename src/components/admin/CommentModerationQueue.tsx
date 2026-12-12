"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type PendingCommentRow = {
  id: string;
  name: string;
  body: string;
  created_at: string;
};

export function CommentModerationQueue({
  initialComments,
}: {
  initialComments: PendingCommentRow[];
}) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleModerate(id: string, status: "approved" | "spam") {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("comments")
        .update({ status })
        .eq("id", id);

      if (!error) {
        setComments((prev) => prev.filter((item) => item.id !== id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-3.5">
      <h2 className="text-[15px] font-bold text-sh-ink">
        Antrean Moderasi Komentar
      </h2>

      {comments.length === 0 ? (
        <div className="rounded-[4px] border border-sh-border bg-sh-pajamas px-3.5 py-6 text-center text-[13px] text-sh-muted">
          Tidak ada komentar yang menunggu moderasi.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {comments.map((comment) => {
            const isBusy = busyId === comment.id;
            return (
              <div
                key={comment.id}
                className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-3 flex flex-col gap-2"
              >
                <p className="text-[13px] font-semibold text-sh-ink">
                  {comment.name}
                </p>
                <p className="text-[12px] text-sh-muted leading-relaxed">
                  {comment.body}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleModerate(comment.id, "approved")}
                    className="h-[28px] px-3 rounded-[4px] bg-sh-emerald text-sh-white text-[13px] font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                  >
                    Setujui
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleModerate(comment.id, "spam")}
                    className="h-[28px] px-3 rounded-[4px] bg-sh-white border border-sh-border-strong text-sh-muted text-[13px] font-semibold hover:text-sh-ink disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    Spam
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
