import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  CommentModerationQueue,
  type PendingCommentRow,
} from "@/components/admin/CommentModerationQueue";

type SearchParams = Promise<{ error?: string }>;

type ContactMessageRow = {
  id: string;
  name: string;
  service: string | null;
  status: "new" | "read" | "followed_up";
};

type ArticleWithTranslations = {
  id: string;
  status: "draft" | "scheduled" | "published";
  created_at: string;
  article_translations: {
    locale: "id" | "en";
    title: string;
  }[];
};

const MESSAGE_BADGE: Record<
  ContactMessageRow["status"],
  { label: string; className: string }
> = {
  new: { label: "BARU", className: "bg-[#fef3c7] text-[#b45309]" },
  read: { label: "DIBACA", className: "bg-[#ede9fe] text-sh-purple" },
  followed_up: {
    label: "DITINDAKLANJUTI",
    className: "bg-[#dcfce7] text-sh-emerald",
  },
};

const ARTICLE_STATUS_LABEL: Record<ArticleWithTranslations["status"], string> = {
  published: "TERBIT",
  scheduled: "TERJADWAL",
  draft: "DRAFT",
};

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const staff = await requireStaff();
  const isAdmin = staff.profile.role === "admin";
  const supabase = await createClient();

  const [messagesRes, commentsRes, articlesRes] = await Promise.all([
    isAdmin
      ? supabase
          .from("contact_messages")
          .select("id, name, service, status")
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] as ContactMessageRow[] }),
    supabase
      .from("comments")
      .select("id, name, body, created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("articles")
      .select("id, status, created_at, article_translations(locale, title)")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const messages = (messagesRes.data ?? []) as ContactMessageRow[];
  const pendingComments = (commentsRes.data ?? []) as PendingCommentRow[];
  const articles = (articlesRes.data ?? []) as ArticleWithTranslations[];

  return (
    <div className="flex flex-col gap-6 max-w-[1200px]">
      {params.error === "forbidden" && (
        <div
          role="alert"
          className="rounded-[4px] border border-[#fcd34d] bg-[#fffbeb] px-4 py-3 text-[13px] text-[#92400e]"
        >
          Akses dibatasi: halaman tersebut hanya tersedia untuk role{" "}
          <span className="font-mono font-bold">ADMIN</span>.
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-sh-border-strong pb-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink leading-[1.22]">
            Overview Operasional CMS
          </h1>
          <p className="text-[13px] text-sh-muted">
            Antrean moderasi komentar, inbox lead masuk, dan status terjemahan
            ID/EN.
          </p>
        </div>
        <Link
          href="/admin/artikel"
          className="inline-flex h-[38px] items-center justify-center rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white hover:opacity-95 transition-opacity shrink-0"
        >
          + Tulis Artikel Baru
        </Link>
      </div>

      {/* Action Queues */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          isAdmin ? "lg:grid-cols-2" : "lg:grid-cols-1"
        }`}
      >
        {isAdmin && (
          <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-sh-ink">
                Inbox Pesan Kontak Terbaru
              </h2>
              <Link
                href="/admin/inbox"
                className="text-[12px] font-semibold text-sh-purple hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            {messages.length === 0 ? (
              <div className="rounded-[4px] border border-sh-border bg-sh-pajamas px-3.5 py-6 text-center text-[13px] text-sh-muted">
                Belum ada pesan kontak masuk.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {messages.map((msg) => {
                  const badge = MESSAGE_BADGE[msg.status];
                  return (
                    <div
                      key={msg.id}
                      className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <p className="truncate text-[13px] font-semibold text-sh-ink">
                          {msg.name}
                        </p>
                        <p className="truncate text-[12px] text-sh-muted">
                          {msg.service ?? "Konsultasi Umum"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-[4px] px-2 py-0.5 font-mono text-[11px] font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <CommentModerationQueue initialComments={pendingComments} />
      </div>

      {/* Artikel & Status Bilingual */}
      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            Artikel Terbaru &amp; Kelengkapan Bahasa (ID / EN)
          </h2>
          <Link
            href="/admin/artikel"
            className="text-[12px] font-semibold text-sh-purple hover:underline"
          >
            Kelola Artikel
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-[4px] border border-sh-border bg-sh-pajamas px-3.5 py-6 text-center text-[13px] text-sh-muted">
            Belum ada artikel. Klik &ldquo;+ Tulis Artikel Baru&rdquo; untuk
            memulai.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {articles.map((article) => {
              const idTrans = article.article_translations.find(
                (t) => t.locale === "id"
              );
              const enTrans = article.article_translations.find(
                (t) => t.locale === "en"
              );
              const title =
                idTrans?.title ?? enTrans?.title ?? "(Tanpa judul)";
              const hasId = Boolean(idTrans);
              const hasEn = Boolean(enTrans);
              const isComplete = hasId && hasEn;
              const langLabel = isComplete
                ? "ID + EN LENGKAP"
                : !hasEn
                  ? "EN BELUM DIISI"
                  : "ID BELUM DIISI";

              return (
                <div
                  key={article.id}
                  className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <p className="text-[13px] font-semibold text-sh-ink">
                    {title}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-[4px] bg-[#ede9fe] px-2 py-0.5 font-mono text-[11px] font-bold text-sh-purple">
                      {ARTICLE_STATUS_LABEL[article.status]}
                    </span>
                    <span
                      className={`rounded-[4px] px-2 py-0.5 font-mono text-[11px] font-bold ${
                        isComplete
                          ? "bg-[#dcfce7] text-sh-emerald"
                          : "bg-[#fef3c7] text-[#b45309]"
                      }`}
                    >
                      {langLabel}
                    </span>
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
