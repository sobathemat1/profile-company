"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/routing";

const PIPELINE_STAGES = [
  {
    num: "01",
    colorClass: "text-sh-purple-light",
    title: { id: "Riset & Strategi", en: "Research & Strategy" },
    desc: {
      id: "Audit bisnis, struktur SEO, & arsitektur informasi",
      en: "Business audit, SEO structure, and information architecture",
    },
    output: {
      id: "Output: Sitemap bilingual, PRD ringkas, & wireframe Figma v2",
      en: "Output: Bilingual sitemap, concise PRD, and Figma v2 wireframes",
    },
  },
  {
    num: "02",
    colorClass: "text-sh-orange",
    title: { id: "Next.js + CMS Build", en: "Next.js + CMS Build" },
    desc: {
      id: "Komponen presisi, bilingual ID/EN, & Supabase RLS",
      en: "Accessible components, bilingual ID/EN, and Supabase RLS",
    },
    output: {
      id: "Output: App Router + CMS Admin/Editor tanpa biaya lisensi",
      en: "Output: App Router + Admin/Editor CMS with zero license fees",
    },
  },
  {
    num: "03",
    colorClass: "text-sh-gold",
    title: { id: "Konten & Distribusi", en: "Content & Distribution" },
    desc: {
      id: "Kalender editorial, visual brand, & optimasi konversi",
      en: "Editorial calendar, brand visuals, and lead conversion",
    },
    output: {
      id: "Output: 24 konten/bulan + funnel inquiry ke WhatsApp",
      en: "Output: 24 posts/month + direct WhatsApp inquiry funnel",
    },
  },
  {
    num: "04",
    colorClass: "text-sh-emerald-light",
    title: { id: "Monitor & Scale", en: "Monitor & Scale" },
    desc: {
      id: "LCP < 1.8s, biaya server Rp0/bln, laporan bulanan",
      en: "LCP < 1.8s, $0/mo free-tier infra, monthly reporting",
    },
    output: {
      id: "Output: Keep-alive cron, Core Web Vitals >= 90, laporan bulanan",
      en: "Output: Keep-alive cron, Core Web Vitals >= 90, monthly reports",
    },
  },
];

export function HeroPipeline({ locale }: { locale: Locale }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PIPELINE_STAGES[activeIdx];
  const progressPct = ((activeIdx + 1) / PIPELINE_STAGES.length) * 100;

  return (
    <div className="rounded-lg border border-sh-purple/70 bg-sh-dark-surface p-6 shadow-[0_18px_40px_rgba(10,5,20,0.45)] lg:col-span-5">
      <div className="flex items-center justify-between border-b border-sh-dark-border pb-3 font-mono text-[11px] font-bold tracking-wider text-sh-light-muted">
        <span>SOBATHEMAT DELIVERY PIPELINE</span>
        <span className="text-sh-purple-light">
          {current.num} / 0{PIPELINE_STAGES.length}
        </span>
      </div>

      {/* Progress hairline */}
      <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-sh-dark-border">
        <div
          className="h-full bg-sh-purple-light transition-all duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mt-4 space-y-2.5" role="tablist" aria-label="Delivery stages">
        {PIPELINE_STAGES.map((st, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={st.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
              className={`flex w-full items-center gap-3.5 rounded-md border px-3.5 py-3 text-left transition-all duration-200 ${
                isActive
                  ? "border-sh-purple bg-sh-dark-elevated translate-x-0.5"
                  : "border-sh-dark-border bg-sh-dark hover:border-sh-purple/50"
              }`}
            >
              <span
                className={`rounded bg-sh-dark-subtle px-2.5 py-1.5 font-mono text-xs font-bold ${st.colorClass}`}
              >
                {st.num}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-sh-white">
                  {st.title[locale]}
                </div>
                <div className="text-xs text-sh-light-muted">
                  {st.desc[locale]}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div
        key={current.num}
        className="animate-sh-panel-in mt-4 rounded border border-sh-dark-border bg-sh-dark px-3.5 py-2.5 font-mono text-[11px] text-sh-purple-light"
      >
        {current.output[locale]}
      </div>
    </div>
  );
}
