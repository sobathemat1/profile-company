import type { Metadata } from "next";
import { Manrope, IBM_Plex_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "SobatHemat.id — Web Development, IT Consulting & Social Media",
    template: "%s | SobatHemat.id",
  },
  description:
    "Agency IT untuk UMKM dan startup: jasa pembuatan website cepat dengan CMS bilingual, konsultasi IT hemat cloud, dan manajemen konten media sosial.",
  icons: {
    icon: "/logos/logo-stacked.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${manrope.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-sh-white text-sh-ink antialiased">
        {children}
      </body>
    </html>
  );
}
