import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: {
    default: "CMS Dashboard",
    template: "%s | SobatHemat CMS",
  },
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireStaff();
  const supabase = await createClient();

  const [{ count: pendingComments }, messagesRes] = await Promise.all([
    supabase
      .from("comments")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    staff.profile.role === "admin"
      ? supabase
          .from("contact_messages")
          .select("id", { count: "exact", head: true })
          .eq("status", "new")
      : Promise.resolve({ count: 0 }),
  ]);

  return (
    <div className="min-h-screen bg-sh-pajamas flex flex-col lg:flex-row">
      <AdminSidebar
        profile={staff.profile}
        email={staff.email}
        pendingComments={pendingComments ?? 0}
        newMessages={messagesRes.count ?? 0}
      />
      <main className="flex-1 min-w-0 px-5 py-6 sm:px-9 sm:py-7">
        {children}
      </main>
    </div>
  );
}
