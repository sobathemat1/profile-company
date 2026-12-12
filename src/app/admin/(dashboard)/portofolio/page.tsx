import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  PortfolioCmsClient,
  type PortfolioRow,
} from "@/components/admin/PortfolioCmsClient";

export default async function AdminPortofolioPage() {
  await requireStaff(["admin"]);
  const supabase = await createClient();

  const { data } = await supabase
    .from("portfolios")
    .select("*, portfolio_images(*)")
    .order("sort_order", { ascending: true });

  return <PortfolioCmsClient initial={(data ?? []) as PortfolioRow[]} />;
}
