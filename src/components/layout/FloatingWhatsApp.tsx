import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/data/site-data";
import type { Locale } from "@/i18n/routing";

export function FloatingWhatsApp({ locale }: { locale: Locale }) {
  const message =
    locale === "id"
      ? "Halo SobatHemat.id, saya ingin konsultasi mengenai layanan website/IT/sosmed."
      : "Hi SobatHemat.id, I would like to discuss a website, IT, or social media project.";

  return (
    <a
      href={getWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat via WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex h-12 items-center gap-2 rounded border border-sh-emerald bg-sh-white px-4 text-sm font-semibold text-sh-emerald shadow-md transition-colors hover:bg-sh-emerald hover:text-sh-white"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
