"use client";

export type EditorLocale = "id" | "en";

export function LocaleTabs({
  locale,
  onChange,
  enComplete,
}: {
  locale: EditorLocale;
  onChange: (l: EditorLocale) => void;
  enComplete?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-sh-border pb-2">
      <div className="flex items-center gap-1">
        {(["id", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => onChange(l)}
            className={`h-[30px] rounded-[4px] px-3 font-mono text-[12px] font-bold uppercase transition-colors cursor-pointer ${
              locale === l
                ? "bg-sh-dark text-sh-white"
                : "bg-sh-pajamas text-sh-muted hover:text-sh-ink"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {enComplete !== undefined && (
        <span
          className={`rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-bold ${
            enComplete
              ? "bg-[#dcfce7] text-sh-emerald"
              : "bg-[#fef3c7] text-[#b45309]"
          }`}
        >
          {enComplete ? "ID + EN LENGKAP" : "EN BELUM DIISI"}
        </span>
      )}
    </div>
  );
}
