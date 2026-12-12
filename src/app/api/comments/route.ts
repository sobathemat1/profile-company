import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";

const commentSchema = z.object({
  articleId: z.string().uuid("ID artikel tidak valid"),
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().email("Format email tidak valid").max(120),
  body: z.string().trim().min(3, "Komentar minimal 3 karakter").max(2000),
  website: z.string().optional(), // honeypot
  turnstileToken: z.string().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`comments:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = commentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 }
    );
  }

  const { articleId, name, email, body, website, turnstileToken } = parsed.data;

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

  const { error } = await supabase.from("comments").insert({
    article_id: articleId,
    name,
    email,
    body,
    status: "pending",
    is_staff_reply: false,
  });

  if (error) {
    return NextResponse.json(
      { error: "Gagal menyimpan komentar." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
