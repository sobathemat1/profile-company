"use client";

import { useState } from "react";
import {
  SiteSettingsForm,
  type HeroSetting,
  type AboutSetting,
  type ContactSetting,
  type SocialsSetting,
} from "./SiteSettingsForm";
import {
  ServicesManager,
  StatsManager,
  TestimonialsManager,
  ClientLogosManager,
  FaqsManager,
  TeamManager,
  type ServiceRow,
  type StatRow,
  type TestimonialRow,
  type ClientLogoRow,
  type FaqRow,
  type TeamMemberRow,
} from "./PageContentManagers";

type TabKey =
  | "hero_about"
  | "contact"
  | "services"
  | "stats"
  | "testimonials"
  | "logos"
  | "faqs"
  | "team";

const TABS: { key: TabKey; label: string }[] = [
  { key: "hero_about", label: "Hero & About" },
  { key: "contact", label: "Kontak & Sosmed" },
  { key: "services", label: "Layanan" },
  { key: "stats", label: "Statistik" },
  { key: "testimonials", label: "Testimoni" },
  { key: "logos", label: "Logo Klien" },
  { key: "faqs", label: "FAQ" },
  { key: "team", label: "Anggota Tim" },
];

type Props = {
  hero: HeroSetting;
  about: AboutSetting;
  contact: ContactSetting;
  socials: SocialsSetting;
  services: ServiceRow[];
  stats: StatRow[];
  testimonials: TestimonialRow[];
  logos: ClientLogoRow[];
  faqs: FaqRow[];
  team: TeamMemberRow[];
};

export function KontenCmsClient(props: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>("hero_about");

  return (
    <div className="flex flex-col gap-6 max-w-[1040px]">
      <div className="border-b border-sh-border-strong pb-4">
        <h1 className="text-[24px] font-bold tracking-[-0.24px] text-sh-ink">
          CMS Konten Halaman (ID / EN)
        </h1>
        <p className="text-[13px] text-sh-muted mt-1">
          Perubahan yang disimpan langsung memperbarui halaman publik via
          On-Demand ISR.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-sh-border pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`h-[34px] rounded-[4px] px-3.5 text-[13px] font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "bg-sh-dark text-sh-white"
                : "bg-sh-white border border-sh-border-strong text-sh-muted hover:text-sh-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "hero_about" && (
        <SiteSettingsForm
          initialHero={props.hero}
          initialAbout={props.about}
          initialContact={props.contact}
          initialSocials={props.socials}
          section="hero_about"
        />
      )}
      {activeTab === "contact" && (
        <SiteSettingsForm
          initialHero={props.hero}
          initialAbout={props.about}
          initialContact={props.contact}
          initialSocials={props.socials}
          section="contact_socials"
        />
      )}
      {activeTab === "services" && <ServicesManager initial={props.services} />}
      {activeTab === "stats" && <StatsManager initial={props.stats} />}
      {activeTab === "testimonials" && (
        <TestimonialsManager initial={props.testimonials} />
      )}
      {activeTab === "logos" && <ClientLogosManager initial={props.logos} />}
      {activeTab === "faqs" && <FaqsManager initial={props.faqs} />}
      {activeTab === "team" && <TeamManager initial={props.team} />}
    </div>
  );
}
