"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/routing";

export function ShareButtons({
  title,
  locale,
}: {
  title: string;
  locale: Locale;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (typeof window === "undefined") return;
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded border border-sh-border-strong bg-sh-white px-3 text-xs font-semibold text-sh-ink hover:border-sh-purple"
      >
        WhatsApp
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          "https://sobathemat.vercel.app"
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded border border-sh-border-strong bg-sh-white px-3 text-xs font-semibold text-sh-ink hover:border-sh-purple"
      >
        LinkedIn
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-9 items-center rounded border border-sh-border-strong bg-sh-white px-3 text-xs font-semibold text-sh-ink hover:border-sh-purple"
      >
        {copied
          ? locale === "id"
            ? "Tersalin"
            : "Copied"
          : locale === "id"
            ? "Salin Link"
            : "Copy Link"}
      </button>
    </div>
  );
}
