import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  createAdminClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

const inviteSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  full_name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  role: z.enum(["admin", "editor"]),
});

const updateSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["admin", "editor"]).optional(),
  is_active: z.boolean().optional(),
});

export async function POST(request: Request) {
  const staff = await getCurrentStaff();
  if (!staff || staff.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di .env.local. Tambahkan service role key untuk mengundang pengguna langsung dari dashboard.",
      },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Admin client unavailable" },
      { status: 503 }
    );
  }

  const { email, full_name, role } = parsed.data;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data: invited, error: inviteError } =
    await adminClient.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${siteUrl}/auth/callback?next=/admin`,
      data: { full_name },
    });

  if (inviteError || !invited.user) {
    return NextResponse.json(
      { error: inviteError?.message ?? "Gagal mengundang pengguna" },
      { status: 400 }
    );
  }

  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: invited.user.id,
    full_name,
    role,
    is_active: true,
  });

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  return NextResponse.json({
    profile: {
      id: invited.user.id,
      full_name,
      role,
      is_active: true,
      created_at: new Date().toISOString(),
    },
  });
}

export async function PATCH(request: Request) {
  const staff = await getCurrentStaff();
  if (!staff || staff.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
      { status: 400 }
    );
  }

  const { id, role, is_active } = parsed.data;

  if (id === staff.userId && is_active === false) {
    return NextResponse.json(
      { error: "Tidak dapat menonaktifkan akun Anda sendiri." },
      { status: 400 }
    );
  }

  const updates: { role?: string; is_active?: boolean; updated_at: string } = {
    updated_at: new Date().toISOString(),
  };
  if (role !== undefined) updates.role = role;
  if (is_active !== undefined) updates.is_active = is_active;

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
