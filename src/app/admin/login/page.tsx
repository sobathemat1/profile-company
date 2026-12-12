import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Masuk ke CMS",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ error?: string; next?: string }>;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isConfigured = Boolean(
    url &&
      key &&
      !url.includes("your-project-id") &&
      !key.includes("your-anon-key")
  );

  return (
    <AdminLoginForm
      initialError={params.error}
      nextPath={params.next}
      isConfigured={isConfigured}
    />
  );
}
