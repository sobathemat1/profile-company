import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").max(120),
  phone: z.string().trim().min(6, "Nomor WhatsApp tidak valid").max(30),
  service: z.string().trim().max(80).optional(),
  message: z.string().trim().min(5, "Pesan minimal 5 karakter").max(3000),
  website: z.string().optional(), // honeypot
  turnstileToken: z.string().optional(),
});

const SERVICE_MAP: Record<string, string> = {
  website: "Pembuatan Website",
  consulting: "Konsultasi IT",
  social: "Manajemen Sosmed",
};

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`contact:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 }
    );
  }

  const { name, email, phone, service, message, website, turnstileToken } =
    parsed.data;

  // Honeypot trap
  if (website && website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const turnstileOk = await verifyTurnstileToken(turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: "Verifikasi anti-spam gagal. Silakan coba lagi." },
      { status: 400 }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project-id")) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.from("contact_messages").insert({
    name,
    email,
    phone,
    service: service ? SERVICE_MAP[service] ?? service : null,
    message,
    status: "new",
  });

  if (error) {
    return NextResponse.json(
      { error: "Gagal mengirim pesan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
