import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  InboxClient,
  type InboxMessageRow,
} from "@/components/admin/InboxClient";

export default async function AdminInboxPage() {
  await requireStaff(["admin"]);
  const supabase = await createClient();

  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return <InboxClient initialMessages={(data ?? []) as InboxMessageRow[]} />;
}
