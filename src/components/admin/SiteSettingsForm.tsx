"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidate } from "@/lib/revalidate";
import { LocaleTabs, type EditorLocale } from "./LocaleTabs";

export type LocalizedPair = { id: string; en: string };

export type HeroSetting = {
  badge?: LocalizedPair;
  headline: LocalizedPair;
  subheadline: LocalizedPair;
  cta_primary: LocalizedPair;
  cta_primary_url?: string;
  cta_secondary: LocalizedPair;
  cta_secondary_url?: string;
};

export type AboutSetting = {
  story: LocalizedPair;
  vision: LocalizedPair;
  mission: LocalizedPair;
};

export type ContactSetting = {
  email: string;
  whatsapp: string;
  whatsapp_template: LocalizedPair;
  address: LocalizedPair;
};

export type SocialsSetting = {
  instagram?: string;
  linkedin?: string;
  github?: string;
};

function emptyPair(): LocalizedPair {
  return { id: "", en: "" };
}

export function SiteSettingsForm({
  initialHero,
  initialAbout,
  initialContact,
  initialSocials,
  section,
}: {
  initialHero: HeroSetting;
  initialAbout: AboutSetting;
  initialContact: ContactSetting;
  initialSocials: SocialsSetting;
  section: "hero_about" | "contact_socials";
}) {
  const [locale, setLocale] = useState<EditorLocale>("id");
  const [hero, setHero] = useState<HeroSetting>({
    badge: initialHero.badge ?? emptyPair(),
    headline: initialHero.headline ?? emptyPair(),
    subheadline: initialHero.subheadline ?? emptyPair(),
    cta_primary: initialHero.cta_primary ?? emptyPair(),
    cta_primary_url: initialHero.cta_primary_url ?? "/#kontak",
    cta_secondary: initialHero.cta_secondary ?? emptyPair(),
    cta_secondary_url: initialHero.cta_secondary_url ?? "/portofolio",
  });
  const [about, setAbout] = useState<AboutSetting>({
    story: initialAbout.story ?? emptyPair(),
    vision: initialAbout.vision ?? emptyPair(),
    mission: initialAbout.mission ?? emptyPair(),
  });
  const [contact, setContact] = useState<ContactSetting>({
    email: initialContact.email ?? "",
    whatsapp: initialContact.whatsapp ?? "",
    whatsapp_template: initialContact.whatsapp_template ?? emptyPair(),
    address: initialContact.address ?? emptyPair(),
  });
  const [socials, setSocials] = useState<SocialsSetting>(initialSocials ?? {});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function saveSetting(key: string, value: unknown) {
    const supabase = createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  async function handleSaveHeroAbout(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await Promise.all([
        saveSetting("hero", hero),
        saveSetting("about", about),
      ]);
      await triggerRevalidate(["/id", "/en", "/id/about", "/en/about"]);
      setStatus("Tersimpan & halaman publik direvalidasi.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveContactSocials(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await Promise.all([
        saveSetting("contact", contact),
        saveSetting("socials", socials),
      ]);
      await triggerRevalidate(["/id", "/en"]);
      setStatus("Info kontak & sosmed tersimpan.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  if (section === "hero_about") {
    const enComplete = Boolean(
      hero.headline.en &&
        hero.subheadline.en &&
        about.story.en &&
        about.vision.en &&
        about.mission.en
    );

    return (
      <form
        onSubmit={handleSaveHeroAbout}
        className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-5"
      >
        <LocaleTabs
          locale={locale}
          onChange={setLocale}
          enComplete={enComplete}
        />

        <div className="flex flex-col gap-4">
          <h2 className="text-[15px] font-bold text-sh-ink">
            Hero Landing Page ({locale.toUpperCase()})
          </h2>
          <div className="grid grid-cols-1 gap-3.5">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-sh-ink">
                Headline
              </label>
              <input
                type="text"
                value={hero.headline[locale]}
                onChange={(e) =>
                  setHero((prev) => ({
                    ...prev,
                    headline: { ...prev.headline, [locale]: e.target.value },
                  }))
                }
                className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-sh-ink">
                Subheadline
              </label>
              <textarea
                rows={3}
                value={hero.subheadline[locale]}
                onChange={(e) =>
                  setHero((prev) => ({
                    ...prev,
                    subheadline: {
                      ...prev.subheadline,
                      [locale]: e.target.value,
                    },
                  }))
                }
                className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Teks CTA Primer ({locale.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={hero.cta_primary[locale]}
                  onChange={(e) =>
                    setHero((prev) => ({
                      ...prev,
                      cta_primary: {
                        ...prev.cta_primary,
                        [locale]: e.target.value,
                      },
                    }))
                  }
                  className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Link Tujuan CTA Primer
                </label>
                <input
                  type="text"
                  value={hero.cta_primary_url ?? "/#kontak"}
                  onChange={(e) =>
                    setHero((prev) => ({
                      ...prev,
                      cta_primary_url: e.target.value,
                    }))
                  }
                  placeholder="/#kontak atau https://wa.me/..."
                  className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 font-mono text-[12px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Teks CTA Sekunder ({locale.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={hero.cta_secondary[locale]}
                  onChange={(e) =>
                    setHero((prev) => ({
                      ...prev,
                      cta_secondary: {
                        ...prev.cta_secondary,
                        [locale]: e.target.value,
                      },
                    }))
                  }
                  className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-sh-ink">
                  Link Tujuan CTA Sekunder
                </label>
                <input
                  type="text"
                  value={hero.cta_secondary_url ?? "/portofolio"}
                  onChange={(e) =>
                    setHero((prev) => ({
                      ...prev,
                      cta_secondary_url: e.target.value,
                    }))
                  }
                  placeholder="/portofolio atau /about"
                  className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 font-mono text-[12px]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-sh-border pt-4">
          <h2 className="text-[15px] font-bold text-sh-ink">
            Profil Perusahaan / About ({locale.toUpperCase()})
          </h2>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-sh-ink">
              Cerita Perusahaan
            </label>
            <textarea
              rows={3}
              value={about.story[locale]}
              onChange={(e) =>
                setAbout((prev) => ({
                  ...prev,
                  story: { ...prev.story, [locale]: e.target.value },
                }))
              }
              className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-sh-ink">
                Visi
              </label>
              <textarea
                rows={2}
                value={about.vision[locale]}
                onChange={(e) =>
                  setAbout((prev) => ({
                    ...prev,
                    vision: { ...prev.vision, [locale]: e.target.value },
                  }))
                }
                className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-sh-ink">
                Misi
              </label>
              <textarea
                rows={2}
                value={about.mission[locale]}
                onChange={(e) =>
                  setAbout((prev) => ({
                    ...prev,
                    mission: { ...prev.mission, [locale]: e.target.value },
                  }))
                }
                className="rounded-[4px] border border-sh-border-strong p-3 text-[13px]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-[12px] text-sh-emerald font-medium">
            {status ?? ""}
          </span>
          <button
            type="submit"
            disabled={saving}
            className="h-[38px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Menyimpan..." : "Simpan Hero & About"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSaveContactSocials}
      className="bg-sh-white border border-sh-border-strong rounded-[6px] p-5 flex flex-col gap-5"
    >
      <LocaleTabs
        locale={locale}
        onChange={setLocale}
        enComplete={Boolean(
          contact.whatsapp_template.en && contact.address.en
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Email Bisnis
          </label>
          <input
            type="email"
            value={contact.email}
            onChange={(e) =>
              setContact((prev) => ({ ...prev, email: e.target.value }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Nomor WhatsApp (tanpa +, mis. 62812...)
          </label>
          <input
            type="text"
            value={contact.whatsapp}
            onChange={(e) =>
              setContact((prev) => ({ ...prev, whatsapp: e.target.value }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 font-mono text-[13px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Template Pesan WhatsApp ({locale.toUpperCase()})
          </label>
          <input
            type="text"
            value={contact.whatsapp_template[locale]}
            onChange={(e) =>
              setContact((prev) => ({
                ...prev,
                whatsapp_template: {
                  ...prev.whatsapp_template,
                  [locale]: e.target.value,
                },
              }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Alamat ({locale.toUpperCase()})
          </label>
          <input
            type="text"
            value={contact.address[locale]}
            onChange={(e) =>
              setContact((prev) => ({
                ...prev,
                address: { ...prev.address, [locale]: e.target.value },
              }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 border-t border-sh-border pt-4">
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            Instagram URL
          </label>
          <input
            type="url"
            value={socials.instagram ?? ""}
            onChange={(e) =>
              setSocials((prev) => ({ ...prev, instagram: e.target.value }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={socials.linkedin ?? ""}
            onChange={(e) =>
              setSocials((prev) => ({ ...prev, linkedin: e.target.value }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-sh-ink">
            GitHub URL
          </label>
          <input
            type="url"
            value={socials.github ?? ""}
            onChange={(e) =>
              setSocials((prev) => ({ ...prev, github: e.target.value }))
            }
            className="h-[38px] rounded-[4px] border border-sh-border-strong px-3 text-[13px]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <span className="text-[12px] text-sh-emerald font-medium">
          {status ?? ""}
        </span>
        <button
          type="submit"
          disabled={saving}
          className="h-[38px] rounded-[4px] bg-sh-purple px-4 text-[13px] font-semibold text-sh-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Menyimpan..." : "Simpan Kontak & Sosmed"}
        </button>
      </div>
    </form>
  );
}
