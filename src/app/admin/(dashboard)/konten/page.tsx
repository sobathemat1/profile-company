import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { KontenCmsClient } from "@/components/admin/KontenCmsClient";
import type {
  HeroSetting,
  AboutSetting,
  ContactSetting,
  SocialsSetting,
} from "@/components/admin/SiteSettingsForm";
import type {
  ServiceRow,
  StatRow,
  TestimonialRow,
  ClientLogoRow,
  FaqRow,
  TeamMemberRow,
} from "@/components/admin/PageContentManagers";

export default async function AdminKontenPage() {
  await requireStaff(["admin"]);
  const supabase = await createClient();

  const [
    settingsRes,
    servicesRes,
    statsRes,
    testimonialsRes,
    logosRes,
    faqsRes,
    teamRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("key, value"),
    supabase.from("services").select("*").order("sort_order"),
    supabase.from("stats").select("*").order("sort_order"),
    supabase.from("testimonials").select("*").order("sort_order"),
    supabase.from("client_logos").select("*").order("sort_order"),
    supabase.from("faqs").select("*").order("sort_order"),
    supabase.from("team_members").select("*").order("sort_order"),
  ]);

  const settingsMap = new Map(
    (settingsRes.data ?? []).map((r) => [r.key, r.value])
  );

  const emptyPair = { id: "", en: "" };

  const hero = (settingsMap.get("hero") ?? {
    headline: emptyPair,
    subheadline: emptyPair,
    cta_primary: emptyPair,
    cta_secondary: emptyPair,
  }) as HeroSetting;

  const about = (settingsMap.get("about") ?? {
    story: emptyPair,
    vision: emptyPair,
    mission: emptyPair,
  }) as AboutSetting;

  const contact = (settingsMap.get("contact") ?? {
    email: "",
    whatsapp: "",
    whatsapp_template: emptyPair,
    address: emptyPair,
  }) as ContactSetting;

  const socials = (settingsMap.get("socials") ?? {}) as SocialsSetting;

  return (
    <KontenCmsClient
      hero={hero}
      about={about}
      contact={contact}
      socials={socials}
      services={(servicesRes.data ?? []) as ServiceRow[]}
      stats={(statsRes.data ?? []) as StatRow[]}
      testimonials={(testimonialsRes.data ?? []) as TestimonialRow[]}
      logos={(logosRes.data ?? []) as ClientLogoRow[]}
      faqs={(faqsRes.data ?? []) as FaqRow[]}
      team={(teamRes.data ?? []) as TeamMemberRow[]}
    />
  );
}
