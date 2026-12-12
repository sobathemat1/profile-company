import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  ArticleCmsClient,
  type ArticleRow,
} from "@/components/admin/ArticleCmsClient";
import type { TaxonomyRow } from "@/components/admin/TaxonomyManager";

export default async function AdminArtikelPage() {
  const staff = await requireStaff(["admin", "editor"]);
  const supabase = await createClient();

  const [articlesRes, categoriesRes, tagsRes] = await Promise.all([
    supabase
      .from("articles")
      .select("*, article_translations(*), article_tags(tag_id)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*"),
    supabase.from("tags").select("*"),
  ]);

  return (
    <ArticleCmsClient
      initialArticles={(articlesRes.data ?? []) as ArticleRow[]}
      initialCategories={(categoriesRes.data ?? []) as TaxonomyRow[]}
      initialTags={(tagsRes.data ?? []) as TaxonomyRow[]}
      currentUserId={staff.userId}
    />
  );
}
