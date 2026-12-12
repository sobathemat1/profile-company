"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/routing";
import type { PublicComment } from "@/lib/public-data";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ArticleCommentsSection({
  articleId,
  locale,
  initialComments,
}: {
  articleId: string;
  locale: Locale;
  initialComments: PublicComment[];
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canSubmitToDb = UUID_REGEX.test(articleId);
  const topLevel = initialComments.filter((c) => !c.parent_id);
  const repliesByParent = new Map<string, PublicComment[]>();
  for (const c of initialComments) {
    if (c.parent_id) {
      const list = repliesByParent.get(c.parent_id) ?? [];
      list.push(c);
      repliesByParent.set(c.parent_id, list);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmitToDb) {
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSubmitted(false);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId,
          name,
          email,
          body,
          website,
          turnstileToken,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(
          json.error ??
            (locale === "id"
              ? "Gagal mengirim komentar."
              : "Failed to submit comment.")
        );
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setBody("");
    } catch {
      setErrorMsg(
        locale === "id"
          ? "Terjadi kesalahan jaringan."
          : "Network error occurred."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-6 pt-4">
      <h2 className="text-xl font-bold tracking-tight text-sh-ink">
        {locale === "id"
          ? `Komentar Pembaca (${initialComments.length})`
          : `Reader Comments (${initialComments.length})`}
      </h2>

      {initialComments.length === 0 ? (
        <div className="rounded-md border border-sh-border bg-sh-pajamas p-5 text-sm text-sh-muted">
          {locale === "id"
            ? "Belum ada komentar. Jadilah yang pertama berdiskusi."
            : "No comments yet. Be the first to share your thoughts."}
        </div>
      ) : (
        <div className="space-y-4">
          {topLevel.map((comment) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            const dateStr = new Date(comment.created_at).toLocaleDateString(
              locale === "id" ? "id-ID" : "en-US",
              { day: "2-digit", month: "short", year: "numeric" }
            );

            return (
              <div key={comment.id} className="space-y-3">
                <div
                  className={`rounded-md border p-5 ${
                    comment.is_staff_reply
                      ? "border-sh-purple bg-sh-lavender"
                      : "border-sh-border bg-sh-pajamas"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-sh-ink">
                      {comment.name}
                    </span>
                    {comment.is_staff_reply && (
                      <span className="rounded bg-sh-purple px-2 py-0.5 font-mono text-[10px] font-bold text-sh-white">
                        TIM SOBATHEMAT
                      </span>
                    )}
                    <span className="text-xs text-sh-muted">· {dateStr}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-sh-ink">
                    {comment.body}
                  </p>
                </div>

                {replies.map((reply) => {
                  const rDate = new Date(reply.created_at).toLocaleDateString(
                    locale === "id" ? "id-ID" : "en-US",
                    { day: "2-digit", month: "short", year: "numeric" }
                  );
                  return (
                    <div
                      key={reply.id}
                      className={`ml-6 rounded-md border p-4 ${
                        reply.is_staff_reply
                          ? "border-sh-purple bg-sh-lavender"
                          : "border-sh-border bg-sh-white"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold text-sh-ink">
                          {reply.name}
                        </span>
                        {reply.is_staff_reply && (
                          <span className="rounded bg-sh-purple px-2 py-0.5 font-mono text-[10px] font-bold text-sh-white">
                            TIM SOBATHEMAT
                          </span>
                        )}
                        <span className="text-xs text-sh-muted">· {rDate}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-sh-ink">
                        {reply.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* Comment Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-sh-border-strong bg-sh-pajamas p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-sh-ink">
          {locale === "id" ? "Tinggalkan Komentar" : "Leave a Comment"}
        </h3>

        {errorMsg && (
          <div className="rounded border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2.5 text-xs text-[#991b1b]">
            {errorMsg}
          </div>
        )}

        {submitted && (
          <div className="rounded border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2.5 text-xs text-[#166534]">
            {locale === "id"
              ? "Terima kasih! Komentar Anda telah dikirim dan menunggu moderasi tim kami."
              : "Thank you! Your comment has been submitted and is awaiting moderation."}
          </div>
        )}

        {/* Honeypot */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-sh-ink">
              {locale === "id" ? "Nama" : "Name"}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded border border-sh-border-strong bg-sh-white px-3 text-sm text-sh-ink focus:border-sh-purple focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-sh-ink">
              Email{" "}
              <span className="font-normal text-sh-muted">
                ({locale === "id" ? "tidak dipublikasikan" : "kept private"})
              </span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded border border-sh-border-strong bg-sh-white px-3 text-sm text-sh-ink focus:border-sh-purple focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-sh-ink">
            {locale === "id" ? "Komentar" : "Comment"}
          </label>
          <textarea
            rows={3}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded border border-sh-border-strong bg-sh-white p-3 text-sm text-sh-ink focus:border-sh-purple focus:outline-none"
          />
        </div>

        <TurnstileWidget onToken={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 items-center justify-center rounded bg-sh-dark px-5 text-sm font-semibold text-sh-white hover:bg-sh-purple disabled:opacity-50 transition-colors cursor-pointer"
        >
          {submitting
            ? locale === "id"
              ? "Mengirim..."
              : "Submitting..."
            : locale === "id"
              ? "Kirim Komentar"
              : "Post Comment"}
        </button>
      </form>
    </section>
  );
}
