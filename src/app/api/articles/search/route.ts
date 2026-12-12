import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const locale = searchParams.get("locale") === "en" ? "en" : "id";

  if (!q) {
    return NextResponse.json({ articleIds: null });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project-id")) {
    return NextResponse.json({ articleIds: null });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("article_translations")
    .select("article_id")
    .eq("locale", locale)
    .textSearch("search_vector", q, {
      type: "websearch",
      config: "simple",
    })
    .limit(50);

  if (error || !data) {
    return NextResponse.json({ articleIds: null });
  }

  return NextResponse.json({
    articleIds: data.map((row) => row.article_id as string),
  });
}
