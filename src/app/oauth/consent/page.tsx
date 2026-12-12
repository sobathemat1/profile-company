import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OAuthConsentCard } from "@/components/oauth/OAuthConsentCard";

export const metadata: Metadata = {
  title: "OAuth Consent | SobatHemat.id",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{
  authorization_id?: string;
}>;

export default async function OAuthConsentPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const authorizationId = params.authorization_id;

  if (!authorizationId) {
    return (
      <OAuthConsentCard
        clientName="Aplikasi Klien OAuth"
        scopes={["openid", "profile", "email"]}
        isPreview
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/admin/login?next=${encodeURIComponent(
        `/oauth/consent?authorization_id=${authorizationId}`
      )}`
    );
  }

  const { data, error } =
    await supabase.auth.oauth.getAuthorizationDetails(authorizationId);

  if (error || !data) {
    return (
      <OAuthConsentCard
        authorizationId={authorizationId}
        clientName="Aplikasi Klien OAuth"
        scopes={[]}
        userEmail={user.email}
        errorMessage={
          error?.message ?? "Permintaan otorisasi tidak valid atau kedaluwarsa."
        }
      />
    );
  }

  if ("redirect_url" in data) {
    redirect(data.redirect_url);
  }

  const scopes = data.scope
    ? data.scope
        .split(/\s+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <OAuthConsentCard
      authorizationId={data.authorization_id}
      clientName={data.client.name}
      clientUri={data.client.uri}
      redirectUri={data.redirect_uri}
      scopes={scopes}
      userEmail={user.email}
    />
  );
}
