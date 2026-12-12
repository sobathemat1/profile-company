import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Match all public routes; exclude API, admin, Next.js internals, and static files
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
