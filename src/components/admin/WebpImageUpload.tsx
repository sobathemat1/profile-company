"use client";

import { useState, useRef } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = [
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/svg+xml",
];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

async function convertToWebP(file: File): Promise<Blob> {
  if (file.type === "image/svg+xml") {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const maxDim = 1600;
  let width = bitmap.width;
  let height = bitmap.height;

  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob ?? file);
      },
      "image/webp",
      0.82
    );
  });
}

type Props = {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  label?: string;
};

export function WebpImageUpload({
  value,
  onChange,
  folder,
  label = "Gambar (otomatis dikonversi ke WebP)",
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format tidak didukung. Gunakan PNG, JPG, WebP, atau SVG.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const processed = await convertToWebP(file);
      const ext = file.type === "image/svg+xml" ? "svg" : "webp";
      const filePath = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(filePath, processed, {
          contentType: ext === "svg" ? "image/svg+xml" : "image/webp",
          upsert: false,
        });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("media").getPublicUrl(filePath);

      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[12px] font-semibold text-sh-ink">{label}</span>

      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative h-16 w-24 overflow-hidden rounded-[4px] border border-sh-border-strong bg-sh-pajamas shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Hapus gambar"
              className="absolute top-1 right-1 rounded bg-sh-dark/80 p-0.5 text-white hover:bg-sh-dark cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="h-16 w-24 rounded-[4px] border border-dashed border-sh-border-strong bg-sh-pajamas flex items-center justify-center shrink-0 text-sh-muted">
            <ImageIcon className="h-5 w-5" />
          </div>
        )}

        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/webp,image/png,image/jpeg,image/svg+xml"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-[34px] self-start items-center gap-1.5 rounded-[4px] border border-sh-border-strong bg-sh-white px-3 text-[12px] font-semibold text-sh-ink hover:bg-sh-pajamas disabled:opacity-50 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Mengompres & Upload..." : "Upload WebP"}</span>
          </button>
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="atau tempel URL gambar..."
            className="h-[32px] w-full rounded-[4px] border border-sh-border px-2.5 text-[12px] text-sh-ink focus:outline-none focus:border-sh-purple"
          />
        </div>
      </div>

      {error && <p className="text-[12px] text-[#b91c1c]">{error}</p>}
    </div>
  );
}
