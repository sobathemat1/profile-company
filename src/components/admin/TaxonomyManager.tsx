"use client";

import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/revalidate";
import type { LocalizedPair } from "./SiteSettingsForm";

export type TaxonomyRow = {
  id: string;
  name: LocalizedPair;
  slug: LocalizedPair;
};

function slugify(val: string) {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function TaxonomyColumn({
  table,
  title,
  items,
  onChange,
}: {
  table: "categories" | "tags";
  title: string;
  items: TaxonomyRow[];
  onChange: (next: TaxonomyRow[]) => void;
}) {
  const [nameId, setNameId] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!nameId.trim()) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const idText = nameId.trim();
      const enText = nameEn.trim() || idText;
      const { data, error } = await supabase
        .from(table)
        .insert({
          name: { id: idText, en: enText },
          slug: { id: slugify(idText), en: slugify(enText) },
        })
        .select()
        .single();

      if (!error && data) {
        onChange([...items, data as TaxonomyRow]);
        setNameId("");
        setNameEn("");
        await triggerRevalidate(["/id/artikel", "/en/artikel"]);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (!error) {
        onChange(items.filter((x) => x.id !== id));
        await triggerRevalidate(["/id/artikel", "/en/artikel"]);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-4">
      <h2 className="text-[15px] font-bold text-sh-ink">
        {title} ({items.length})
      </h2>

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        <input
          type="text"
          required
          placeholder="Nama ID"
          value={nameId}
          onChange={(e) => setNameId(e.target.value)}
          className="sm:col-span-2 h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
        />
        <input
          type="text"
          placeholder="Nama EN (opsional)"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="sm:col-span-2 h-[36px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
        />
        <button
          type="submit"
          disabled={busy}
          className="h-[36px] inline-flex items-center justify-center gap-1 rounded-[4px] bg-sh-purple px-3 text-[13px] font-semibold text-sh-white disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah</span>
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-sh-pajamas border border-sh-border rounded-[4px] px-3 py-2 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-sh-ink truncate">
                {item.name.id} <span className="font-normal text-sh-muted">/ {item.name.en}</span>
              </p>
              <p className="font-mono text-[11px] text-sh-muted truncate">
                {item.slug.id} · {item.slug.en}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDelete(item.id)}
              className="h-7 w-7 inline-flex items-center justify-center rounded border border-sh-border-strong bg-sh-white text-sh-muted hover:text-[#b91c1c] cursor-pointer shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TaxonomyManager({
  categories,
  tags,
  onCategoriesChange,
  onTagsChange,
}: {
  categories: TaxonomyRow[];
  tags: TaxonomyRow[];
  onCategoriesChange: (next: TaxonomyRow[]) => void;
  onTagsChange: (next: TaxonomyRow[]) => void;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <TaxonomyColumn
        table="categories"
        title="Kategori Artikel"
        items={categories}
        onChange={onCategoriesChange}
      />
      <TaxonomyColumn
        table="tags"
        title="Tag Artikel"
        items={tags}
        onChange={onTagsChange}
      />
    </div>
  );
}
