"use client";

import { useState } from "react";
import { Eye, Pencil, Trash2, Plus, X, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/revalidate";
import { renderTiptapContent, type TiptapNode } from "@/lib/tiptap-renderer";
import { LocaleTabs, type EditorLocale } from "./LocaleTabs";
import { WebpImageUpload } from "./WebpImageUpload";
import { TiptapEditor, type TiptapDoc } from "./TiptapEditor";
import { TaxonomyManager, type TaxonomyRow } from "./TaxonomyManager";

export type ArticleTranslationRow = {
  id?: string;
  locale: EditorLocale;
  title: string;
  slug: string;
  excerpt: string;
  content: TiptapDoc;
  meta_title: string | null;
  meta_description: string | null;
  og_image_url: string | null;
};

export type ArticleRow = {
  id: string;
  author_id: string | null;
  category_id: string | null;
  thumbnail_url: string | null;
  status: "draft" | "scheduled" | "published";
  published_at: string | null;
  created_at: string;
  article_translations: ArticleTranslationRow[];
  article_tags: { tag_id: string }[];
};

type TranslationDraft = {
  title: string;
  slug: string;
  excerpt: string;
  content: TiptapDoc;
  meta_title: string;
  meta_description: string;
  og_image_url: string;
};

function emptyTranslation(): TranslationDraft {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: {},
    meta_title: "",
    meta_description: "",
    og_image_url: "",
  };
}

function slugify(val: string) {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function ArticleCmsClient({
  initialArticles,
  initialCategories,
  initialTags,
  currentUserId,
}: {
  initialArticles: ArticleRow[];
  initialCategories: TaxonomyRow[];
  initialTags: TaxonomyRow[];
  currentUserId: string;
}) {
  const [section, setSection] = useState<"articles" | "taxonomy">("articles");
  const [articles, setArticles] = useState<ArticleRow[]>(initialArticles);
  const [categories, setCategories] = useState<TaxonomyRow[]>(initialCategories);
  const [tags, setTags] = useState<TaxonomyRow[]>(initialTags);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [langFilter, setLangFilter] = useState<string>("all");

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorLocale, setEditorLocale] = useState<EditorLocale>("id");
  const [categoryId, setCategoryId] = useState<string>(
    initialCategories[0]?.id ?? ""
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [status, setStatus] = useState<ArticleRow["status"]>("draft");
  const [publishedAt, setPublishedAt] = useState("");
  const [trans, setTrans] = useState<Record<EditorLocale, TranslationDraft>>({
    id: emptyTranslation(),
    en: emptyTranslation(),
  });

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  function resetEditor() {
    setEditingId(null);
    setEditorLocale("id");
    setCategoryId(categories[0]?.id ?? "");
    setSelectedTagIds([]);
    setThumbnailUrl("");
    setStatus("draft");
    setPublishedAt("");
    setTrans({ id: emptyTranslation(), en: emptyTranslation() });
    setErrorMsg(null);
    setSuccessMsg(null);
  }

  function startEdit(row: ArticleRow) {
    setEditingId(row.id);
    setCategoryId(row.category_id ?? "");
    setSelectedTagIds(row.article_tags.map((t) => t.tag_id));
    setThumbnailUrl(row.thumbnail_url ?? "");
    setStatus(row.status);
    setPublishedAt(toDatetimeLocal(row.published_at));

    const idRow = row.article_translations.find((t) => t.locale === "id");
    const enRow = row.article_translations.find((t) => t.locale === "en");

    setTrans({
      id: idRow
        ? {
            title: idRow.title,
            slug: idRow.slug,
            excerpt: idRow.excerpt,
            content: idRow.content ?? {},
            meta_title: idRow.meta_title ?? "",
            meta_description: idRow.meta_description ?? "",
            og_image_url: idRow.og_image_url ?? "",
          }
        : emptyTranslation(),
      en: enRow
        ? {
            title: enRow.title,
            slug: enRow.slug,
            excerpt: enRow.excerpt,
            content: enRow.content ?? {},
            meta_title: enRow.meta_title ?? "",
            meta_description: enRow.meta_description ?? "",
            og_image_url: enRow.og_image_url ?? "",
          }
        : emptyTranslation(),
    });
    setErrorMsg(null);
    setSuccessMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateTrans(
    locale: EditorLocale,
    patch: Partial<TranslationDraft>
  ) {
    setTrans((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], ...patch },
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!trans.id.title.trim()) {
      setErrorMsg("Judul Bahasa Indonesia wajib diisi.");
      setEditorLocale("id");
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      const computedPublishedAt =
        status === "published" && !publishedAt
          ? new Date().toISOString()
          : publishedAt
            ? new Date(publishedAt).toISOString()
            : null;

      const articlePayload = {
        author_id: currentUserId,
        category_id: categoryId || null,
        thumbnail_url: thumbnailUrl || null,
        status,
        published_at: computedPublishedAt,
        updated_at: new Date().toISOString(),
      };

      let articleId = editingId;

      if (editingId) {
        const { error } = await supabase
          .from("articles")
          .update(articlePayload)
          .eq("id", editingId);
        if (error) {
          setErrorMsg(error.message);
          return;
        }
      } else {
        const { data, error } = await supabase
          .from("articles")
          .insert(articlePayload)
          .select("id")
          .single();
        if (error || !data) {
          setErrorMsg(error?.message ?? "Gagal membuat artikel.");
          return;
        }
        articleId = data.id;
      }

      if (!articleId) return;

      // Upsert ID translation + optional EN translation
      const translationsToSave: Omit<ArticleTranslationRow, "id">[] = [];
      for (const loc of ["id", "en"] as const) {
        const t = trans[loc];
        if (!t.title.trim()) continue;
        translationsToSave.push({
          locale: loc,
          title: t.title.trim(),
          slug: t.slug.trim() || slugify(t.title),
          excerpt: t.excerpt.trim(),
          content: t.content ?? {},
          meta_title: t.meta_title.trim() || null,
          meta_description: t.meta_description.trim() || null,
          og_image_url: t.og_image_url.trim() || null,
        });
      }

      for (const tr of translationsToSave) {
        const { error: trErr } = await supabase
          .from("article_translations")
          .upsert(
            { article_id: articleId, ...tr },
            { onConflict: "article_id,locale" }
          );
        if (trErr) {
          setErrorMsg(`Error (${tr.locale.toUpperCase()}): ${trErr.message}`);
          return;
        }
      }

      // If EN was cleared on an existing article, remove EN translation
      if (editingId && !trans.en.title.trim()) {
        await supabase
          .from("article_translations")
          .delete()
          .eq("article_id", articleId)
          .eq("locale", "en");
      }

      // Sync tags
      await supabase.from("article_tags").delete().eq("article_id", articleId);
      if (selectedTagIds.length > 0) {
        await supabase.from("article_tags").insert(
          selectedTagIds.map((tagId) => ({
            article_id: articleId!,
            tag_id: tagId,
          }))
        );
      }

      // Refetch updated article
      const { data: refreshed } = await supabase
        .from("articles")
        .select("*, article_translations(*), article_tags(tag_id)")
        .eq("id", articleId)
        .single();

      if (refreshed) {
        const row = refreshed as ArticleRow;
        setArticles((prev) =>
          editingId
            ? prev.map((a) => (a.id === articleId ? row : a))
            : [row, ...prev]
        );
      }

      const pathsToRevalidate = [
        "/id",
        "/en",
        "/id/artikel",
        "/en/artikel",
        ...translationsToSave.map((t) =>
          t.locale === "id" ? `/id/artikel/${t.slug}` : `/en/artikel/${t.slug}`
        ),
      ];
      await triggerRevalidate(pathsToRevalidate);

      setSuccessMsg("Artikel tersimpan & halaman publik direvalidasi.");
      if (!editingId) resetEditor();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("articles").delete().eq("id", id);
      if (!error) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
        if (editingId === id) resetEditor();
        await triggerRevalidate(["/id", "/en", "/id/artikel", "/en/artikel"]);
      }
    } finally {
      setBusy(false);
    }
  }

  const currentTrans = trans[editorLocale];
  const enComplete = Boolean(trans.en.title.trim() && trans.en.excerpt.trim());

  const filteredArticles = articles.filter((art) => {
    const idT = art.article_translations.find((t) => t.locale === "id");
    const enT = art.article_translations.find((t) => t.locale === "en");
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      idT?.title.toLowerCase().includes(q) ||
      enT?.title.toLowerCase().includes(q) ||
      idT?.slug.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || art.status === statusFilter;
    const matchCat =
      catFilter === "all" || art.category_id === catFilter;
    const matchLang =
      langFilter === "all" ||
      (langFilter === "complete" && Boolean(idT && enT)) ||
      (langFilter === "missing_en" && !enT);
    return matchQ && matchStatus && matchCat && matchLang;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1120px]">
      <div className="border-b border-sh-border-strong pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
            CMS Artikel Digital
          </h1>
          <p className="text-[13px] text-sh-muted mt-1">
            Editor bilingual Tiptap, kategori/tag, jadwal terbit, dan SEO meta.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSection("articles")}
            className={`h-[34px] rounded-[4px] px-3.5 text-[13px] font-semibold cursor-pointer ${
              section === "articles"
                ? "bg-sh-dark text-sh-white"
                : "bg-sh-white border border-sh-border-strong text-sh-muted"
            }`}
          >
            Artikel ({articles.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("taxonomy")}
            className={`h-[34px] rounded-[4px] px-3.5 text-[13px] font-semibold cursor-pointer ${
              section === "taxonomy"
                ? "bg-sh-dark text-sh-white"
                : "bg-sh-white border border-sh-border-strong text-sh-muted"
            }`}
          >
            Kategori &amp; Tag
          </button>
        </div>
      </div>

      {section === "taxonomy" ? (
        <TaxonomyManager
          categories={categories}
          tags={tags}
          onCategoriesChange={setCategories}
          onTagsChange={setTags}
        />
      ) : (
        <>
          {/* Article Editor Form */}
          <form
            onSubmit={handleSave}
            className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold text-sh-ink">
                {editingId ? "Edit Artikel" : "Tulis Artikel Baru"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="inline-flex h-[32px] items-center gap-1.5 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-ink hover:bg-sh-pajamas cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Preview ({editorLocale.toUpperCase()})</span>
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetEditor}
                    className="inline-flex h-[32px] items-center gap-1 rounded-[4px] border border-sh-border-strong px-3 text-[12px] font-semibold text-sh-muted hover:text-sh-ink cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Buat Baru</span>
                  </button>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#991b1b]">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="rounded-[4px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2.5 text-[13px] text-[#166534]">
                {successMsg}
              </div>
            )}

            {/* Shared Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Kategori
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-[36px] rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[13px]"
                >
                  <option value="">Tanpa Kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Status Publikasi
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as ArticleRow["status"])
                  }
                  className="h-[36px] rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[13px]"
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Terjadwal</option>
                  <option value="published">Terbit</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Tanggal Terbit / Jadwal
                </label>
                <input
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[12px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <WebpImageUpload
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
                folder="articles"
                label="Thumbnail Artikel (WebP)"
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-sh-ink">
                  Tag Artikel
                </span>
                <div className="flex flex-wrap gap-2 rounded-[4px] border border-sh-border bg-sh-pajamas p-2.5 min-h-[64px]">
                  {tags.map((t) => {
                    const checked = selectedTagIds.includes(t.id);
                    return (
                      <label
                        key={t.id}
                        className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-[12px] cursor-pointer ${
                          checked
                            ? "border-sh-purple bg-sh-lavender font-semibold text-sh-purple"
                            : "border-sh-border bg-sh-white text-sh-muted"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedTagIds((prev) =>
                              checked
                                ? prev.filter((x) => x !== t.id)
                                : [...prev, t.id]
                            )
                          }
                          className="hidden"
                        />
                        {t.name.id}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bilingual Fields */}
            <LocaleTabs
              locale={editorLocale}
              onChange={setEditorLocale}
              enComplete={enComplete}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Judul Artikel ({editorLocale.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={currentTrans.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    updateTrans(editorLocale, {
                      title: nextTitle,
                      slug:
                        currentTrans.slug || !editingId
                          ? slugify(nextTitle)
                          : currentTrans.slug,
                    });
                  }}
                  placeholder={
                    editorLocale === "id"
                      ? "Tips Website Cepat..."
                      : "Fast Website Tips..."
                  }
                  className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Slug URL ({editorLocale.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={currentTrans.slug}
                  onChange={(e) =>
                    updateTrans(editorLocale, { slug: slugify(e.target.value) })
                  }
                  placeholder="tips-website-cepat"
                  className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 font-mono text-[12px]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-sh-ink">
                Ringkasan / Excerpt ({editorLocale.toUpperCase()})
              </label>
              <textarea
                rows={2}
                value={currentTrans.excerpt}
                onChange={(e) =>
                  updateTrans(editorLocale, { excerpt: e.target.value })
                }
                className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-sh-ink">
                Konten Artikel ({editorLocale.toUpperCase()})
              </label>
              <TiptapEditor
                value={currentTrans.content}
                onChange={(doc) => updateTrans(editorLocale, { content: doc })}
              />
            </div>

            {/* SEO Meta */}
            <div className="border-t border-sh-border pt-4 flex flex-col gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sh-purple">
                SEO &amp; Open Graph ({editorLocale.toUpperCase()})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Meta Title (opsional)"
                  value={currentTrans.meta_title}
                  onChange={(e) =>
                    updateTrans(editorLocale, { meta_title: e.target.value })
                  }
                  className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Meta Description (opsional)"
                  value={currentTrans.meta_description}
                  onChange={(e) =>
                    updateTrans(editorLocale, {
                      meta_description: e.target.value,
                    })
                  }
                  className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
                />
              </div>
              <WebpImageUpload
                value={currentTrans.og_image_url}
                onChange={(url) =>
                  updateTrans(editorLocale, { og_image_url: url })
                }
                folder="og"
                label="OG Image Khusus (opsional, WebP)"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="h-[40px] rounded-[4px] bg-sh-purple px-5 text-[13px] font-semibold text-sh-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                {busy
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan Artikel"
                    : "Simpan Artikel"}
              </button>
            </div>
          </form>

          {/* Article List + Filters */}
          <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-[15px] font-bold text-sh-ink">
                Daftar Artikel ({filteredArticles.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-sh-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari judul..."
                    className="h-[32px] w-44 rounded-[4px] border border-sh-border-strong pl-8 pr-2.5 text-[12px]"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-[32px] rounded-[4px] border border-sh-border-strong bg-sh-white px-2 text-[12px]"
                >
                  <option value="all">Semua Status</option>
                  <option value="published">Terbit</option>
                  <option value="scheduled">Terjadwal</option>
                  <option value="draft">Draft</option>
                </select>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className="h-[32px] rounded-[4px] border border-sh-border-strong bg-sh-white px-2 text-[12px]"
                >
                  <option value="all">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.id}
                    </option>
                  ))}
                </select>
                <select
                  value={langFilter}
                  onChange={(e) => setLangFilter(e.target.value)}
                  className="h-[32px] rounded-[4px] border border-sh-border-strong bg-sh-white px-2 text-[12px]"
                >
                  <option value="all">Semua Bahasa</option>
                  <option value="complete">ID + EN Lengkap</option>
                  <option value="missing_en">EN Belum Diisi</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {filteredArticles.map((art) => {
                const idT = art.article_translations.find(
                  (t) => t.locale === "id"
                );
                const enT = art.article_translations.find(
                  (t) => t.locale === "en"
                );
                const complete = Boolean(idT && enT);

                return (
                  <div
                    key={art.id}
                    className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-sh-ink truncate">
                        {idT?.title ?? enT?.title ?? "(Tanpa judul)"}
                      </p>
                      <p className="font-mono text-[11px] text-sh-muted truncate">
                        /{idT?.slug ?? enT?.slug ?? ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-[4px] bg-[#ede9fe] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sh-purple">
                        {art.status}
                      </span>
                      <span
                        className={`rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-bold ${
                          complete
                            ? "bg-[#dcfce7] text-sh-emerald"
                            : "bg-[#fef3c7] text-[#b45309]"
                        }`}
                      >
                        {complete ? "ID + EN" : "EN KOSONG"}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEdit(art)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-sh-purple cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(art.id)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-[#b91c1c] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-[8px] bg-sh-white p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-sh-border pb-3 mb-5">
              <span className="font-mono text-[11px] font-bold uppercase text-sh-purple">
                PREVIEW ARTIKEL ({editorLocale.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded p-1 text-sh-muted hover:text-sh-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {thumbnailUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt={currentTrans.title}
                className="mb-5 h-56 w-full rounded-lg object-cover border border-sh-border"
              />
            )}
            <h2 className="text-2xl font-bold text-sh-ink mb-2">
              {currentTrans.title || "(Belum ada judul)"}
            </h2>
            {currentTrans.excerpt && (
              <p className="text-sm text-sh-muted mb-5">
                {currentTrans.excerpt}
              </p>
            )}
            <div className="space-y-4 border-t border-sh-border pt-5">
              {renderTiptapContent(currentTrans.content as TiptapNode, "prev")}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
