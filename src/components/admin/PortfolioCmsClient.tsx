"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Pencil, Trash2, Star, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/revalidate";
import { LocaleTabs, type EditorLocale } from "./LocaleTabs";
import { WebpImageUpload } from "./WebpImageUpload";
import type { LocalizedPair } from "./SiteSettingsForm";

export type PortfolioImageRow = {
  id: string;
  portfolio_id: string;
  image_url: string;
  sort_order: number;
};

export type PortfolioRow = {
  id: string;
  slug: string;
  client_name: string;
  service_category: "website" | "consulting" | "social_media";
  outcome: LocalizedPair;
  title: LocalizedPair;
  summary: LocalizedPair;
  content: {
    challenge?: LocalizedPair;
    solution?: LocalizedPair;
    results?: { id: string[]; en: string[] };
  };
  live_url: string | null;
  is_featured: boolean;
  sort_order: number;
  portfolio_images?: PortfolioImageRow[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function PortfolioCmsClient({ initial }: { initial: PortfolioRow[] }) {
  const [items, setItems] = useState<PortfolioRow[]>(initial);
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [slug, setSlug] = useState("");
  const [clientName, setClientName] = useState("");
  const [category, setCategory] =
    useState<PortfolioRow["service_category"]>("website");
  const [liveUrl, setLiveUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [title, setTitle] = useState<LocalizedPair>({ id: "", en: "" });
  const [summary, setSummary] = useState<LocalizedPair>({ id: "", en: "" });
  const [outcome, setOutcome] = useState<LocalizedPair>({ id: "", en: "" });
  const [challenge, setChallenge] = useState<LocalizedPair>({ id: "", en: "" });
  const [solution, setSolution] = useState<LocalizedPair>({ id: "", en: "" });
  const [resultsId, setResultsId] = useState("");
  const [resultsEn, setResultsEn] = useState("");
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [pendingGalleryUrl, setPendingGalleryUrl] = useState("");

  function resetForm() {
    setEditingId(null);
    setSlug("");
    setClientName("");
    setCategory("website");
    setLiveUrl("");
    setIsFeatured(true);
    setTitle({ id: "", en: "" });
    setSummary({ id: "", en: "" });
    setOutcome({ id: "", en: "" });
    setChallenge({ id: "", en: "" });
    setSolution({ id: "", en: "" });
    setResultsId("");
    setResultsEn("");
    setGalleryUrls([]);
    setPendingGalleryUrl("");
    setErrorMsg(null);
  }

  function startEdit(item: PortfolioRow) {
    setEditingId(item.id);
    setSlug(item.slug);
    setClientName(item.client_name);
    setCategory(item.service_category);
    setLiveUrl(item.live_url ?? "");
    setIsFeatured(item.is_featured);
    setTitle(item.title);
    setSummary(item.summary);
    setOutcome(item.outcome ?? { id: "", en: "" });
    setChallenge(item.content?.challenge ?? { id: "", en: "" });
    setSolution(item.content?.solution ?? { id: "", en: "" });
    setResultsId((item.content?.results?.id ?? []).join("\n"));
    setResultsEn((item.content?.results?.en ?? []).join("\n"));
    setGalleryUrls(
      (item.portfolio_images ?? [])
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((img) => img.image_url)
    );
    setErrorMsg(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);

    try {
      const supabase = createClient();
      const finalSlug = slug.trim() || slugify(`${clientName}-${title.id}`);
      const payload = {
        slug: finalSlug,
        client_name: clientName.trim(),
        service_category: category,
        outcome,
        title,
        summary,
        content: {
          challenge,
          solution,
          results: {
            id: resultsId.split("\n").map((s) => s.trim()).filter(Boolean),
            en: resultsEn.split("\n").map((s) => s.trim()).filter(Boolean),
          },
        },
        live_url: liveUrl.trim() || null,
        is_featured: isFeatured,
      };

      let savedId = editingId;
      let savedRow: PortfolioRow | null = null;

      if (editingId) {
        const { data, error } = await supabase
          .from("portfolios")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        savedRow = data as PortfolioRow;
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("portfolios")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        savedId = data.id;
        savedRow = data as PortfolioRow;
      }

      if (savedId) {
        await supabase
          .from("portfolio_images")
          .delete()
          .eq("portfolio_id", savedId);

        if (galleryUrls.length > 0) {
          const rows = galleryUrls.map((url, idx) => ({
            portfolio_id: savedId!,
            image_url: url,
            sort_order: idx + 1,
          }));
          const { data: imgs } = await supabase
            .from("portfolio_images")
            .insert(rows)
            .select();
          if (savedRow && imgs) {
            savedRow.portfolio_images = imgs as PortfolioImageRow[];
          }
        } else if (savedRow) {
          savedRow.portfolio_images = [];
        }
      }

      if (savedRow) {
        if (editingId) {
          setItems((prev) =>
            prev.map((x) => (x.id === editingId ? savedRow! : x))
          );
        } else {
          setItems((prev) => [...prev, savedRow!]);
        }
        resetForm();
        await triggerRevalidate([
          "/id",
          "/en",
          "/id/portofolio",
          "/en/portofolio",
          `/id/portofolio/${savedRow.slug}`,
          `/en/portofolio/${savedRow.slug}`,
        ]);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setBusy(true);
    try {
      const a = items[index];
      const b = items[target];
      const aOrder = a.sort_order;
      const bOrder =
        b.sort_order === a.sort_order ? a.sort_order + direction : b.sort_order;
      const supabase = createClient();
      await Promise.all([
        supabase.from("portfolios").update({ sort_order: bOrder }).eq("id", a.id),
        supabase.from("portfolios").update({ sort_order: aOrder }).eq("id", b.id),
      ]);
      const next = [...items];
      next[index] = { ...b, sort_order: aOrder };
      next[target] = { ...a, sort_order: bOrder };
      setItems(next);
      await triggerRevalidate(["/id", "/en", "/id/portofolio", "/en/portofolio"]);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("portfolios").delete().eq("id", id);
      if (!error) {
        setItems((prev) => prev.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate(["/id", "/en", "/id/portofolio", "/en/portofolio"]);
      }
    } finally {
      setBusy(false);
    }
  }

  const enComplete = Boolean(title.en && summary.en && outcome.en);

  return (
    <div className="flex flex-col gap-6 max-w-[1040px]">
      <div className="border-b border-sh-border-strong pb-4">
        <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
          CMS Portofolio &amp; Studi Kasus
        </h1>
        <p className="text-[13px] text-sh-muted mt-1">
          Kelola studi kasus klien bilingual (ID/EN), galeri WebP, dan proyek
          unggulan Landing Page.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit Portofolio" : "Tambah Portofolio Baru"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[12px] font-semibold text-sh-muted hover:text-sh-ink cursor-pointer"
            >
              Batal Edit
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] text-[#991b1b]">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Nama Klien
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="KOPINUSA ROASTERY"
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Slug URL
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="otomatis dari judul jika kosong"
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 font-mono text-[12px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Kategori Layanan
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as PortfolioRow["service_category"])
              }
              className="h-[36px] rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[13px]"
            >
              <option value="website">Pembuatan Website</option>
              <option value="consulting">Konsultasi IT</option>
              <option value="social_media">Manajemen Sosmed</option>
            </select>
          </div>
        </div>

        <LocaleTabs
          locale={locale}
          onChange={setLocale}
          enComplete={enComplete}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Judul Proyek ({locale.toUpperCase()})
            </label>
            <input
              type="text"
              required={locale === "id"}
              value={title[locale]}
              onChange={(e) =>
                setTitle((p) => ({ ...p, [locale]: e.target.value }))
              }
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Metrik Dampak ({locale.toUpperCase()})
            </label>
            <input
              type="text"
              value={outcome[locale]}
              onChange={(e) =>
                setOutcome((p) => ({ ...p, [locale]: e.target.value }))
              }
              placeholder="mis. +185% Lead Masuk"
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Ringkasan ({locale.toUpperCase()})
          </label>
          <textarea
            rows={2}
            value={summary[locale]}
            onChange={(e) =>
              setSummary((p) => ({ ...p, [locale]: e.target.value }))
            }
            className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Tantangan ({locale.toUpperCase()})
            </label>
            <textarea
              rows={2}
              value={challenge[locale]}
              onChange={(e) =>
                setChallenge((p) => ({ ...p, [locale]: e.target.value }))
              }
              className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Solusi ({locale.toUpperCase()})
            </label>
            <textarea
              rows={2}
              value={solution[locale]}
              onChange={(e) =>
                setSolution((p) => ({ ...p, [locale]: e.target.value }))
              }
              className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Hasil Terukur — 1 baris per poin ({locale.toUpperCase()})
          </label>
          <textarea
            rows={3}
            value={locale === "id" ? resultsId : resultsEn}
            onChange={(e) =>
              locale === "id"
                ? setResultsId(e.target.value)
                : setResultsEn(e.target.value)
            }
            className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
          />
        </div>

        <div className="border-t border-sh-border pt-4 flex flex-col gap-3">
          <WebpImageUpload
            value={pendingGalleryUrl}
            onChange={(url) => {
              if (url) {
                setGalleryUrls((prev) => [...prev, url]);
                setPendingGalleryUrl("");
              }
            }}
            folder="portfolios"
            label="Tambah Gambar Galeri Portofolio (WebP)"
          />
          {galleryUrls.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {galleryUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative h-16 w-24 rounded-[4px] border border-sh-border-strong overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Galeri ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 rounded bg-sh-dark/80 p-0.5 text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="Live URL proyek (opsional)"
              className="h-[34px] w-64 rounded-[4px] border border-sh-border-strong px-3 text-[12px]"
            />
            <label className="flex items-center gap-1.5 text-[12px] font-semibold text-sh-ink">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Tampilkan sebagai Unggulan di Landing Page
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="h-[38px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {busy
              ? "Menyimpan..."
              : editingId
                ? "Simpan Perubahan"
                : "Tambah Portofolio"}
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        <h3 className="text-[14px] font-bold text-sh-ink">
          Daftar Portofolio ({items.length})
        </h3>
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-sh-purple">
                  {item.client_name}
                </span>
                {item.is_featured && (
                  <Star className="h-3.5 w-3.5 fill-[#fca326] text-[#fca326]" />
                )}
              </div>
              <p className="text-[13px] font-semibold text-sh-ink truncate">
                {item.title.id}
              </p>
              <p className="text-[11px] text-sh-muted truncate">
                /{item.slug} · {item.portfolio_images?.length ?? 0} gambar
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={busy || idx === 0}
                onClick={() => handleMove(idx, -1)}
                className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy || idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
                className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted disabled:opacity-35 cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => startEdit(item)}
                className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-sh-purple cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(item.id)}
                className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-[#b91c1c] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
