import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { TEAM_MEMBERS } from "@/data/site-data";

const VALUES = [
  {
    num: "01",
    title: { id: "Transparan di Biaya", en: "Cost Transparency" },
    desc: {
      id: "Arsitektur dioptimalkan agar tetap ringan di free tier tanpa biaya tersembunyi.",
      en: "Architectures tuned to stay lean on free-tier infrastructure with zero hidden fees.",
    },
  },
  {
    num: "02",
    title: { id: "Kemandirian Klien", en: "Client Independence" },
    desc: {
      id: "Semua konten bisa diedit sendiri lewat CMS bilingual tanpa menyentuh kode.",
      en: "Every section can be updated directly through the bilingual CMS without code.",
    },
  },
  {
    num: "03",
    title: { id: "Berbasis Performa", en: "Performance Driven" },
    desc: {
      id: "Setiap rilis diukur dengan Core Web Vitals, SEO, dan konversi nyata.",
      en: "Every release is measured against Core Web Vitals, SEO, and real lead conversion.",
    },
  },
  {
    num: "04",
    title: { id: "Iterasi Cepat", en: "Fast Iteration" },
    desc: {
      id: "Pengembangan Agile mingguan dengan preview link yang bisa dipantau langsung.",
      en: "Weekly Agile sprints with live preview URLs you can inspect anytime.",
    },
  },
];

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;

  return (
    <main>
      {/* Hero */}
      <section className="bg-sh-dark py-20 text-sh-white">
        <div className="mx-auto max-w-6xl space-y-5 px-6">
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl">
            {lang === "id"
              ? "Teknologi Kelas Enterprise, Dirancang agar Terjangkau untuk UMKM."
              : "Enterprise-Grade Web Engineering, Priced for Growing Businesses."}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-sh-light-muted sm:text-lg">
            {lang === "id"
              ? "SobatHemat.id berdiri dari keresahan sederhana: bisnis kecil sering dipaksa memilih antara website lambat yang murah atau agensi mahal dengan biaya server bulanan yang membengkak."
              : "SobatHemat.id was built to solve a simple problem: small businesses shouldn't have to choose between slow cheap templates and bloated agency retainers."}
          </p>
        </div>
      </section>

      {/* Story + Visi/Misi */}
      <section className="bg-sh-white py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-2xl font-bold tracking-tight text-sh-ink sm:text-3xl">
              {lang === "id"
                ? "Cerita & Pendekatan Kami"
                : "Our Story & Approach"}
            </h2>
            <p className="text-base leading-relaxed text-sh-muted">
              {lang === "id"
                ? "Sejak 2023, kami menggabungkan arsitektur web modern (Next.js + Supabase) dengan workflow konten media sosial yang terstruktur. Hasilnya: klien mendapatkan sistem yang cepat, aman, mudah dikelola lewat CMS sendiri, tanpa biaya infrastruktur berlebih."
                : "Since 2023, we have paired modern web architecture (Next.js + Supabase) with structured social media workflows so clients get fast, secure, self-managed systems without unnecessary cloud overhead."}
            </p>
          </div>

          <div className="space-y-5 rounded-lg border border-sh-border bg-sh-lavender p-7 lg:col-span-5">
            <div>
              <h3 className="text-sm font-bold text-sh-purple">
                {lang === "id" ? "Visi" : "Vision"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-sh-ink">
                {lang === "id"
                  ? "Menjadi mitra digital paling efisien bagi bisnis bertumbuh di Indonesia."
                  : "To be the most cost-efficient digital engineering partner for growing businesses."}
              </p>
            </div>
            <div className="border-t border-sh-border pt-4">
              <h3 className="text-sm font-bold text-sh-purple">
                {lang === "id" ? "Misi" : "Mission"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-sh-ink">
                {lang === "id"
                  ? "Membangun fondasi web & konten yang mandiri dikelola pemilik bisnis dalam hitungan menit."
                  : "To ship web and content foundations that business owners can manage independently in minutes."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Values */}
      <section className="bg-sh-lavender py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-sh-ink sm:text-3xl">
            {lang === "id"
              ? "Prinsip Kerja Tim SobatHemat"
              : "How We Work"}
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div
                key={v.num}
                className="space-y-2 rounded-md border border-sh-border bg-sh-white p-6"
              >
                <div className="font-mono text-xs font-bold text-sh-purple">
                  {v.num}
                </div>
                <h3 className="text-base font-bold text-sh-ink">
                  {v.title[lang]}
                </h3>
                <p className="text-sm leading-relaxed text-sh-muted">
                  {v.desc[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-sh-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight text-sh-ink sm:text-3xl">
            {lang === "id"
              ? "Tim di Balik SobatHemat.id"
              : "The Team Behind SobatHemat.id"}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="space-y-3 rounded-lg border border-sh-border bg-sh-pajamas p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sh-dark font-mono text-sm font-bold text-sh-white">
                  {member.initials}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-sh-ink">
                    {member.name}
                  </h3>
                  <div className="text-xs font-semibold text-sh-purple">
                    {member.role[lang]}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-sh-muted">
                  {member.bio[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
