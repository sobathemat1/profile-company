"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Plus, Pencil, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/revalidate";
import { LocaleTabs, type EditorLocale } from "./LocaleTabs";
import { WebpImageUpload } from "./WebpImageUpload";
import type { LocalizedPair } from "./SiteSettingsForm";

export type ServiceRow = {
  id: string;
  title: LocalizedPair;
  description: LocalizedPair;
  deliverables: { id: string[]; en: string[] };
  icon: string | null;
  sort_order: number;
  is_active: boolean;
};

export type StatRow = {
  id: string;
  tag: LocalizedPair;
  metric: string;
  caption: LocalizedPair;
  sort_order: number;
};

export type TestimonialRow = {
  id: string;
  name: string;
  position: string;
  photo_url: string | null;
  quote: LocalizedPair;
  rating: number | null;
  sort_order: number;
  is_visible: boolean;
};

export type ClientLogoRow = {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  sort_order: number;
};

export type FaqRow = {
  id: string;
  question: LocalizedPair;
  answer: LocalizedPair;
  sort_order: number;
  is_visible: boolean;
};

export type TeamMemberRow = {
  id: string;
  name: string;
  role: LocalizedPair;
  bio: LocalizedPair;
  photo_url: string | null;
  socials: { linkedin?: string; github?: string };
  sort_order: number;
};

async function swapSortOrder<T extends { id: string; sort_order: number }>(
  table: string,
  items: T[],
  index: number,
  direction: -1 | 1
): Promise<T[] | null> {
  const target = index + direction;
  if (target < 0 || target >= items.length) return null;

  const next = [...items];
  const a = next[index];
  const b = next[target];
  const aOrder = a.sort_order;
  const bOrder = b.sort_order === a.sort_order ? a.sort_order + direction : b.sort_order;

  const supabase = createClient();
  const [resA, resB] = await Promise.all([
    supabase.from(table).update({ sort_order: bOrder }).eq("id", a.id),
    supabase.from(table).update({ sort_order: aOrder }).eq("id", b.id),
  ]);

  if (resA.error || resB.error) return null;

  next[index] = { ...b, sort_order: aOrder };
  next[target] = { ...a, sort_order: bOrder };
  await triggerRevalidate();
  return next;
}

function RowActions({
  index,
  total,
  onMove,
  onEdit,
  onDelete,
  busy,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onEdit: () => void;
  onDelete: () => void;
  busy: boolean;
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        disabled={busy || index === 0}
        onClick={() => onMove(-1)}
        title="Naik"
        className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-sh-ink disabled:opacity-35 cursor-pointer"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy || index === total - 1}
        onClick={() => onMove(1)}
        title="Turun"
        className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-sh-ink disabled:opacity-35 cursor-pointer"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onEdit}
        title="Edit"
        className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-sh-purple cursor-pointer"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        title="Hapus"
        className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-[#b91c1c] cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ============================================================
   1. Services Manager
============================================================ */
export function ServicesManager({ initial }: { initial: ServiceRow[] }) {
  const [items, setItems] = useState(initial);
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState<LocalizedPair>({ id: "", en: "" });
  const [description, setDescription] = useState<LocalizedPair>({ id: "", en: "" });
  const [deliverablesId, setDeliverablesId] = useState("");
  const [deliverablesEn, setDeliverablesEn] = useState("");
  const [icon, setIcon] = useState("Globe");
  const [isActive, setIsActive] = useState(true);

  function resetForm() {
    setEditingId(null);
    setTitle({ id: "", en: "" });
    setDescription({ id: "", en: "" });
    setDeliverablesId("");
    setDeliverablesEn("");
    setIcon("Globe");
    setIsActive(true);
  }

  function startEdit(item: ServiceRow) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setDeliverablesId((item.deliverables?.id ?? []).join("\n"));
    setDeliverablesEn((item.deliverables?.en ?? []).join("\n"));
    setIcon(item.icon ?? "Globe");
    setIsActive(item.is_active);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const supabase = createClient();
      const payload = {
        title,
        description,
        deliverables: {
          id: deliverablesId.split("\n").map((s) => s.trim()).filter(Boolean),
          en: deliverablesEn.split("\n").map((s) => s.trim()).filter(Boolean),
        },
        icon,
        is_active: isActive,
      };

      if (editingId) {
        const { data, error } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (!error && data) {
          setItems((prev) => prev.map((x) => (x.id === editingId ? data : x)));
          resetForm();
          await triggerRevalidate();
        }
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("services")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (!error && data) {
          setItems((prev) => [...prev, data]);
          resetForm();
          await triggerRevalidate();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (!error) {
        setItems((prev) => prev.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit Layanan" : "Tambah Layanan Baru"}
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
        <LocaleTabs
          locale={locale}
          onChange={setLocale}
          enComplete={Boolean(title.en && description.en)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Judul Layanan ({locale.toUpperCase()})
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
              Ikon (Lucide name) &amp; Status
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="h-[36px] flex-1 rounded-[4px] border border-sh-border-strong px-3 font-mono text-[12px]"
              />
              <label className="flex items-center gap-1.5 text-[12px] font-medium text-sh-ink">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Aktif
              </label>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Deskripsi ({locale.toUpperCase()})
          </label>
          <textarea
            rows={2}
            value={description[locale]}
            onChange={(e) =>
              setDescription((p) => ({ ...p, [locale]: e.target.value }))
            }
            className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Deliverables — 1 baris per poin ({locale.toUpperCase()})
          </label>
          <textarea
            rows={3}
            value={locale === "id" ? deliverablesId : deliverablesEn}
            onChange={(e) =>
              locale === "id"
                ? setDeliverablesId(e.target.value)
                : setDeliverablesEn(e.target.value)
            }
            className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-[36px] items-center gap-1.5 rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{editingId ? "Simpan Perubahan" : "Tambah Layanan"}</span>
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        <h3 className="text-[14px] font-bold text-sh-ink">
          Daftar Layanan ({items.length})
        </h3>
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-sh-ink truncate">
                {item.title.id}
              </p>
              <p className="text-[11px] text-sh-muted truncate">
                EN: {item.title.en || "—"} · {item.is_active ? "Aktif" : "Nonaktif"}
              </p>
            </div>
            <RowActions
              index={idx}
              total={items.length}
              busy={busy}
              onMove={async (dir) => {
                setBusy(true);
                const swapped = await swapSortOrder("services", items, idx, dir);
                if (swapped) setItems(swapped);
                setBusy(false);
              }}
              onEdit={() => startEdit(item)}
              onDelete={() => handleDelete(item.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   2. Stats Manager
============================================================ */
export function StatsManager({ initial }: { initial: StatRow[] }) {
  const [items, setItems] = useState(initial);
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [metric, setMetric] = useState("");
  const [tag, setTag] = useState<LocalizedPair>({ id: "", en: "" });
  const [caption, setCaption] = useState<LocalizedPair>({ id: "", en: "" });

  function resetForm() {
    setEditingId(null);
    setMetric("");
    setTag({ id: "", en: "" });
    setCaption({ id: "", en: "" });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const supabase = createClient();
      const payload = { metric, tag, caption };
      if (editingId) {
        const { data, error } = await supabase
          .from("stats")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (!error && data) {
          setItems((p) => p.map((x) => (x.id === editingId ? data : x)));
          resetForm();
          await triggerRevalidate();
        }
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("stats")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (!error && data) {
          setItems((p) => [...p, data]);
          resetForm();
          await triggerRevalidate();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("stats").delete().eq("id", id);
      if (!error) {
        setItems((p) => p.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit Statistik" : "Tambah Statistik"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[12px] font-semibold text-sh-muted cursor-pointer"
            >
              Batal
            </button>
          )}
        </div>
        <LocaleTabs
          locale={locale}
          onChange={setLocale}
          enComplete={Boolean(tag.en && caption.en)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Angka Metrik (mis. 54+, 98%, &lt;1.8s)
            </label>
            <input
              type="text"
              required
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 font-mono text-[13px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Label ({locale.toUpperCase()})
            </label>
            <input
              type="text"
              required={locale === "id"}
              value={tag[locale]}
              onChange={(e) =>
                setTag((p) => ({ ...p, [locale]: e.target.value }))
              }
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Keterangan ({locale.toUpperCase()})
          </label>
          <input
            type="text"
            value={caption[locale]}
            onChange={(e) =>
              setCaption((p) => ({ ...p, [locale]: e.target.value }))
            }
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="h-[36px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
          >
            {editingId ? "Simpan" : "Tambah Statistik"}
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-[14px] font-bold text-sh-purple shrink-0">
                {item.metric}
              </span>
              <span className="text-[13px] font-semibold text-sh-ink truncate">
                {item.tag.id}
              </span>
            </div>
            <RowActions
              index={idx}
              total={items.length}
              busy={busy}
              onMove={async (dir) => {
                setBusy(true);
                const swapped = await swapSortOrder("stats", items, idx, dir);
                if (swapped) setItems(swapped);
                setBusy(false);
              }}
              onEdit={() => {
                setEditingId(item.id);
                setMetric(item.metric);
                setTag(item.tag);
                setCaption(item.caption);
              }}
              onDelete={() => handleDelete(item.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   3. Testimonials Manager
============================================================ */
export function TestimonialsManager({ initial }: { initial: TestimonialRow[] }) {
  const [items, setItems] = useState(initial);
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [quote, setQuote] = useState<LocalizedPair>({ id: "", en: "" });
  const [rating, setRating] = useState(5);
  const [isVisible, setIsVisible] = useState(true);

  function resetForm() {
    setEditingId(null);
    setName("");
    setPosition("");
    setPhotoUrl("");
    setQuote({ id: "", en: "" });
    setRating(5);
    setIsVisible(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const supabase = createClient();
      const payload = {
        name,
        position,
        photo_url: photoUrl || null,
        quote,
        rating,
        is_visible: isVisible,
      };
      if (editingId) {
        const { data, error } = await supabase
          .from("testimonials")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (!error && data) {
          setItems((p) => p.map((x) => (x.id === editingId ? data : x)));
          resetForm();
          await triggerRevalidate();
        }
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("testimonials")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (!error && data) {
          setItems((p) => [...p, data]);
          resetForm();
          await triggerRevalidate();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("testimonials").delete().eq("id", id);
      if (!error) {
        setItems((p) => p.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit Testimoni" : "Tambah Testimoni"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-[12px] font-semibold text-sh-muted cursor-pointer">
              Batal
            </button>
          )}
        </div>
        <LocaleTabs locale={locale} onChange={setLocale} enComplete={Boolean(quote.en)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Nama Klien"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
          <input
            type="text"
            required
            placeholder="Jabatan / Perusahaan"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <textarea
          rows={2}
          placeholder={`Kutipan testimoni (${locale.toUpperCase()})`}
          value={quote[locale]}
          onChange={(e) => setQuote((p) => ({ ...p, [locale]: e.target.value }))}
          className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
        />
        <WebpImageUpload
          value={photoUrl}
          onChange={setPhotoUrl}
          folder="testimonials"
          label="Foto Klien (opsional, WebP)"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-[12px]">
            <label className="flex items-center gap-1.5">
              Rating:
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded border border-sh-border-strong px-2 py-1"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isVisible}
                onChange={(e) => setIsVisible(e.target.checked)}
              />
              Tampilkan
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="h-[36px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
          >
            {editingId ? "Simpan" : "Tambah Testimoni"}
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-sh-ink truncate">
                {item.name} — <span className="font-normal text-sh-muted">{item.position}</span>
              </p>
              <p className="text-[12px] text-sh-muted truncate">{item.quote.id}</p>
            </div>
            <RowActions
              index={idx}
              total={items.length}
              busy={busy}
              onMove={async (dir) => {
                setBusy(true);
                const swapped = await swapSortOrder("testimonials", items, idx, dir);
                if (swapped) setItems(swapped);
                setBusy(false);
              }}
              onEdit={() => {
                setEditingId(item.id);
                setName(item.name);
                setPosition(item.position);
                setPhotoUrl(item.photo_url ?? "");
                setQuote(item.quote);
                setRating(item.rating ?? 5);
                setIsVisible(item.is_visible);
              }}
              onDelete={() => handleDelete(item.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   4. Client Logos Manager
============================================================ */
export function ClientLogosManager({ initial }: { initial: ClientLogoRow[] }) {
  const [items, setItems] = useState(initial);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  function resetForm() {
    setEditingId(null);
    setName("");
    setLogoUrl("");
    setWebsiteUrl("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!logoUrl) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const payload = {
        name,
        logo_url: logoUrl,
        website_url: websiteUrl || null,
      };
      if (editingId) {
        const { data, error } = await supabase
          .from("client_logos")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (!error && data) {
          setItems((p) => p.map((x) => (x.id === editingId ? data : x)));
          resetForm();
          await triggerRevalidate();
        }
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("client_logos")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (!error && data) {
          setItems((p) => [...p, data]);
          resetForm();
          await triggerRevalidate();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("client_logos").delete().eq("id", id);
      if (!error) {
        setItems((p) => p.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit Logo Klien" : "Tambah Logo Klien"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-[12px] font-semibold text-sh-muted cursor-pointer">
              Batal
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Nama Klien / Partner"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
          <input
            type="url"
            placeholder="Website URL (opsional)"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <WebpImageUpload
          value={logoUrl}
          onChange={setLogoUrl}
          folder="logos"
          label="Logo Klien (WebP / SVG)"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy || !logoUrl}
            className="h-[36px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
          >
            {editingId ? "Simpan" : "Tambah Logo"}
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        {items.length === 0 ? (
          <p className="text-[13px] text-sh-muted text-center py-4">
            Belum ada logo klien.
          </p>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.logo_url} alt={item.name} className="h-7 w-14 object-contain bg-white rounded border border-sh-border p-0.5" />
                <span className="text-[13px] font-semibold text-sh-ink truncate">
                  {item.name}
                </span>
              </div>
              <RowActions
                index={idx}
                total={items.length}
                busy={busy}
                onMove={async (dir) => {
                  setBusy(true);
                  const swapped = await swapSortOrder("client_logos", items, idx, dir);
                  if (swapped) setItems(swapped);
                  setBusy(false);
                }}
                onEdit={() => {
                  setEditingId(item.id);
                  setName(item.name);
                  setLogoUrl(item.logo_url);
                  setWebsiteUrl(item.website_url ?? "");
                }}
                onDelete={() => handleDelete(item.id)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================
   5. FAQs Manager
============================================================ */
export function FaqsManager({ initial }: { initial: FaqRow[] }) {
  const [items, setItems] = useState(initial);
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [question, setQuestion] = useState<LocalizedPair>({ id: "", en: "" });
  const [answer, setAnswer] = useState<LocalizedPair>({ id: "", en: "" });
  const [isVisible, setIsVisible] = useState(true);

  function resetForm() {
    setEditingId(null);
    setQuestion({ id: "", en: "" });
    setAnswer({ id: "", en: "" });
    setIsVisible(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const supabase = createClient();
      const payload = { question, answer, is_visible: isVisible };
      if (editingId) {
        const { data, error } = await supabase
          .from("faqs")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (!error && data) {
          setItems((p) => p.map((x) => (x.id === editingId ? data : x)));
          resetForm();
          await triggerRevalidate();
        }
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("faqs")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (!error && data) {
          setItems((p) => [...p, data]);
          resetForm();
          await triggerRevalidate();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("faqs").delete().eq("id", id);
      if (!error) {
        setItems((p) => p.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit FAQ" : "Tambah FAQ"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-[12px] font-semibold text-sh-muted cursor-pointer">
              Batal
            </button>
          )}
        </div>
        <LocaleTabs
          locale={locale}
          onChange={setLocale}
          enComplete={Boolean(question.en && answer.en)}
        />
        <input
          type="text"
          required={locale === "id"}
          placeholder={`Pertanyaan (${locale.toUpperCase()})`}
          value={question[locale]}
          onChange={(e) => setQuestion((p) => ({ ...p, [locale]: e.target.value }))}
          className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
        />
        <textarea
          rows={3}
          placeholder={`Jawaban (${locale.toUpperCase()})`}
          value={answer[locale]}
          onChange={(e) => setAnswer((p) => ({ ...p, [locale]: e.target.value }))}
          className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
        />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-[12px] font-medium">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            Tampilkan di Landing Page
          </label>
          <button
            type="submit"
            disabled={busy}
            className="h-[36px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
          >
            {editingId ? "Simpan FAQ" : "Tambah FAQ"}
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-sh-ink truncate">
                {item.question.id}
              </p>
              <p className="text-[11px] text-sh-muted truncate">
                EN: {item.question.en || "—"}
              </p>
            </div>
            <RowActions
              index={idx}
              total={items.length}
              busy={busy}
              onMove={async (dir) => {
                setBusy(true);
                const swapped = await swapSortOrder("faqs", items, idx, dir);
                if (swapped) setItems(swapped);
                setBusy(false);
              }}
              onEdit={() => {
                setEditingId(item.id);
                setQuestion(item.question);
                setAnswer(item.answer);
                setIsVisible(item.is_visible);
              }}
              onDelete={() => handleDelete(item.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   6. Team Members Manager
============================================================ */
export function TeamManager({ initial }: { initial: TeamMemberRow[] }) {
  const [items, setItems] = useState(initial);
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState<LocalizedPair>({ id: "", en: "" });
  const [bio, setBio] = useState<LocalizedPair>({ id: "", en: "" });
  const [photoUrl, setPhotoUrl] = useState("");
  const [linkedin, setLinkedin] = useState("");

  function resetForm() {
    setEditingId(null);
    setName("");
    setRole({ id: "", en: "" });
    setBio({ id: "", en: "" });
    setPhotoUrl("");
    setLinkedin("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const supabase = createClient();
      const payload = {
        name,
        role,
        bio,
        photo_url: photoUrl || null,
        socials: linkedin ? { linkedin } : {},
      };
      if (editingId) {
        const { data, error } = await supabase
          .from("team_members")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (!error && data) {
          setItems((p) => p.map((x) => (x.id === editingId ? data : x)));
          resetForm();
          await triggerRevalidate();
        }
      } else {
        const nextOrder = (items[items.length - 1]?.sort_order ?? 0) + 1;
        const { data, error } = await supabase
          .from("team_members")
          .insert({ ...payload, sort_order: nextOrder })
          .select()
          .single();
        if (!error && data) {
          setItems((p) => [...p, data]);
          resetForm();
          await triggerRevalidate();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("team_members").delete().eq("id", id);
      if (!error) {
        setItems((p) => p.filter((x) => x.id !== id));
        if (editingId === id) resetForm();
        await triggerRevalidate();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSave}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-sh-ink">
            {editingId ? "Edit Anggota Tim" : "Tambah Anggota Tim"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-[12px] font-semibold text-sh-muted cursor-pointer">
              <X className="h-4 w-4 inline mr-0.5" /> Batal
            </button>
          )}
        </div>
        <LocaleTabs
          locale={locale}
          onChange={setLocale}
          enComplete={Boolean(role.en && bio.en)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Nama Lengkap"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
          <input
            type="text"
            required={locale === "id"}
            placeholder={`Jabatan (${locale.toUpperCase()})`}
            value={role[locale]}
            onChange={(e) => setRole((p) => ({ ...p, [locale]: e.target.value }))}
            className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <textarea
          rows={2}
          placeholder={`Bio singkat (${locale.toUpperCase()})`}
          value={bio[locale]}
          onChange={(e) => setBio((p) => ({ ...p, [locale]: e.target.value }))}
          className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <WebpImageUpload
            value={photoUrl}
            onChange={setPhotoUrl}
            folder="team"
            label="Foto Anggota (opsional, WebP)"
          />
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              LinkedIn URL (opsional)
            </label>
            <input
              type="url"
              placeholder="https://linkedin.com/in/..."
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="h-[36px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
          >
            {editingId ? "Simpan" : "Tambah Anggota"}
          </button>
        </div>
      </form>

      <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-sh-ink truncate">
                {item.name}
              </p>
              <p className="text-[11px] text-sh-muted truncate">
                {item.role.id}
              </p>
            </div>
            <RowActions
              index={idx}
              total={items.length}
              busy={busy}
              onMove={async (dir) => {
                setBusy(true);
                const swapped = await swapSortOrder("team_members", items, idx, dir);
                if (swapped) setItems(swapped);
                setBusy(false);
              }}
              onEdit={() => {
                setEditingId(item.id);
                setName(item.name);
                setRole(item.role);
                setBio(item.bio);
                setPhotoUrl(item.photo_url ?? "");
                setLinkedin(item.socials?.linkedin ?? "");
              }}
              onDelete={() => handleDelete(item.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
