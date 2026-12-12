import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type StaffRole = "admin" | "editor";

export type StaffProfile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: StaffRole;
  is_active: boolean;
};

export type StaffSession = {
  userId: string;
  email: string | null;
  profile: StaffProfile;
};

export async function getCurrentStaff(): Promise<StaffSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (
    !profile ||
    !profile.is_active ||
    (profile.role !== "admin" && profile.role !== "editor")
  ) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: {
      id: profile.id,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
      role: profile.role as StaffRole,
      is_active: profile.is_active,
    },
  };
}

export async function requireStaff(
  allowedRoles?: StaffRole[]
): Promise<StaffSession> {
  const staff = await getCurrentStaff();

  if (!staff) {
    redirect("/admin/login");
  }

  if (allowedRoles && !allowedRoles.includes(staff.profile.role)) {
    redirect("/admin?error=forbidden");
  }

  return staff;
}
