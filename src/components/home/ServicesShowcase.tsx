"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/site-data";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export function ServicesShowcase({
  locale,
  services = SERVICES,
}: {
  locale: Locale;
  services?: ServiceItem[];
}) {
  const [activeId, setActiveId] = useState(services[0]?.id ?? SERVICES[0].id);
  const active = services.find((s) => s.id === activeId) ?? services[0] ?? SERVICES[0];

  return (
    <section id="layanan" className="bg-sh-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-sh-ink sm:text-4xl">
            {locale === "id"
              ? "Satu Mitra Teknis untuk Website, Cloud, dan Pertumbuhan Konten."
              : "One Technical Partner for Websites, Lean Cloud, and Content Growth."}
          </h2>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left selector tabs */}
          <div className="flex flex-col gap-3 lg:col-span-5" role="tablist">
            {services.map((svc) => {
              const isSelected = svc.id === active.id;
              return (
                <button
                  key={svc.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(svc.id)}
                  className={`rounded-md border p-5 text-left transition-colors ${
                    isSelected
                      ? "border-sh-purple bg-sh-lavender ring-1 ring-sh-purple"
                      : "border-sh-border bg-sh-white hover:border-sh-border-strong"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? "text-sh-purple" : "text-sh-muted"
                      }`}
                    >
                      {svc.number}
                    </span>
                    <span className="text-base font-bold text-sh-ink">
                      {svc.title[locale]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-sh-muted">
                    {svc.shortDesc[locale]}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right active detail panel + wireframe preview */}
          <div
            key={active.id}
            role="tabpanel"
            className="animate-sh-panel-in flex flex-col justify-between gap-6 rounded-lg border border-sh-border bg-sh-lavender p-7 lg:col-span-7"
          >
            <div className="space-y-4">
              <h3 className="text-2xl font-bold tracking-tight text-sh-ink">
                {active.title[locale]}
              </h3>
              <p className="text-base leading-relaxed text-sh-muted">
                {active.fullDesc[locale]}
              </p>

              {/* Wireframe / Spec Preview */}
              <div className="rounded-md border border-sh-border-strong bg-sh-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sh-border pb-3 font-mono text-xs">
                  <span className="font-bold text-sh-ink">
                    {active.wireframeTitle}
                  </span>
                  <span className="font-medium text-sh-emerald">
                    {active.wireframeBadge}
                  </span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="rounded border border-sh-border bg-sh-pajamas p-3">
                    <div className="text-xs text-sh-muted">
                      {locale === "id" ? "Stack / Format" : "Stack / Format"}
                    </div>
                    <div className="mt-1 text-sm font-bold text-sh-ink">
                      {active.stackLabel[locale]}
                    </div>
                  </div>
                  <div className="rounded border border-sh-border bg-sh-pajamas p-3">
                    <div className="text-xs text-sh-muted">
                      {locale === "id" ? "Estimasi" : "Timeline"}
                    </div>
                    <div className="mt-1 text-sm font-bold text-sh-ink">
                      {active.timeline[locale]}
                    </div>
                  </div>
                  <div className="rounded border border-sh-border bg-sh-pajamas p-3">
                    <div className="text-xs text-sh-muted">
                      {locale === "id" ? "Efisiensi" : "Efficiency"}
                    </div>
                    <div className="mt-1 text-sm font-bold text-sh-ink">
                      {active.hostingCost[locale]}
                    </div>
                  </div>
                </div>
              </div>

              <ul className="space-y-2 pt-1">
                {active.deliverables[locale].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-sh-ink"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sh-purple" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <Link
                href="/#kontak"
                className="inline-flex h-11 items-center justify-center rounded bg-sh-dark px-5 text-sm font-semibold text-sh-white transition-colors hover:bg-sh-purple"
              >
                {active.ctaLabel[locale]}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
