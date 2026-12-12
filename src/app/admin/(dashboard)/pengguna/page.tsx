import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isServiceRoleConfigured } from "@/lib/supabase/admin";
import {
  UserManagementClient,
  type UserProfileRow,
} from "@/components/admin/UserManagementClient";

export default async function AdminUsersPage() {
  const staff = await requireStaff(["admin"]);
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at")
    .order("created_at", { ascending: false });

  return (
    <UserManagementClient
      initialUsers={(data ?? []) as UserProfileRow[]}
      currentUserId={staff.userId}
      serviceRoleReady={isServiceRoleConfigured()}
    />
  );
}
