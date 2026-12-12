import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentStaff } from "@/lib/auth";

const DEFAULT_PUBLIC_PATHS = [
  "/id",
  "/en",
  "/id/about",
  "/en/about",
  "/id/portofolio",
  "/en/portofolio",
  "/id/artikel",
  "/en/artikel",
];

export async function POST(request: Request) {
  const secret = request.headers.get("x-revalidation-secret");
  const expectedSecret = process.env.REVALIDATION_SECRET;
  const hasValidSecret =
    Boolean(expectedSecret) &&
    !expectedSecret?.includes("replace-with") &&
    secret === expectedSecret;

  if (!hasValidSecret) {
    const staff = await getCurrentStaff();
    if (!staff) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = await request.json().catch(() => ({}));
  const customPaths = Array.isArray(body?.paths)
    ? body.paths.filter((p: unknown): p is string => typeof p === "string")
    : [];

  const paths = customPaths.length > 0 ? customPaths : DEFAULT_PUBLIC_PATHS;

  for (const path of paths) {
    revalidatePath(path);
  }
  revalidatePath("/[locale]", "layout");

  return NextResponse.json({
    revalidated: true,
    paths,
    timestamp: new Date().toISOString(),
  });
}
