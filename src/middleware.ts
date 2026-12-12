import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const ADMIN_ONLY_PREFIXES = [
  "/admin/konten",
  "/admin/portofolio",
  "/admin/inbox",
  "/admin/pengguna",
  "/admin/pengaturan",
];

function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes("your-project-id") &&
      !key.includes("your-anon-key")
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/auth") || pathname.startsWith("/oauth")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const isLoginPage = pathname === "/admin/login";

    if (!isSupabaseConfigured()) {
      if (isLoginPage) {
        return NextResponse.next();
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("error", "supabase_not_configured");
      return NextResponse.redirect(loginUrl);
    }

    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            response = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      if (isLoginPage) {
        return response;
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .maybeSingle();

    const isActiveStaff =
      Boolean(profile?.is_active) &&
      (profile?.role === "admin" || profile?.role === "editor");

    if (!isActiveStaff) {
      if (isLoginPage) {
        return response;
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }

    if (isLoginPage) {
      const nextParam = request.nextUrl.searchParams.get("next");
      const safeNext =
        nextParam &&
        (nextParam.startsWith("/admin") || nextParam.startsWith("/oauth"))
          ? nextParam
          : "/admin";
      return NextResponse.redirect(new URL(safeNext, request.url));
    }

    const isAdminOnlyRoute = ADMIN_ONLY_PREFIXES.some((prefix) =>
      pathname.startsWith(prefix)
    );

    if (isAdminOnlyRoute && profile?.role !== "admin") {
      const adminUrl = new URL("/admin", request.url);
      adminUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(adminUrl);
    }

    return response;
  }

  return intlMiddleware(request);
}

export const config = {
  // Match public routes, /admin, and /auth; exclude API, Next.js internals, and static files
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
