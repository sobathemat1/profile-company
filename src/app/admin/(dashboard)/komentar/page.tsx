import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  CommentModerationClient,
  type AdminCommentRow,
} from "@/components/admin/CommentModerationClient";

export default async function AdminKomentarPage() {
  const staff = await requireStaff(["admin", "editor"]);
  const supabase = await createClient();

  const { data } = await supabase
    .from("comments")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <CommentModerationClient
      initialComments={(data ?? []) as AdminCommentRow[]}
      staffName={staff.profile.full_name}
      staffEmail={staff.email ?? "tim@sobathemat.id"}
    />
  );
}
