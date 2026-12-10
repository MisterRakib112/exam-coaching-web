import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { isRole, parseSession, SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * Quick redirects before any page renders, using only the cookie:
 *   - no /bn or /en prefix      → add /bn
 *   - /bn                       → your home, or login if logged out
 *   - /bn/login while logged in → your home
 *   - /bn/student|teacher|admin → login if logged out, your home if not your role
 * Pages still check with requireUser() (lib/auth.ts); this is not security.
 */
export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const hasLang = segments.length > 0 && hasLocale(segments[0]);
  const lang = hasLang ? segments[0] : defaultLocale;
  const rest = hasLang ? segments.slice(1) : segments;
  const area = rest[0];

  const session = parseSession(request.cookies.get(SESSION_COOKIE)?.value);
  const loginPath = `/${lang}/login`;
  const homePath = session ? `/${lang}/${session.role}` : loginPath;

  let target: string | null = null;
  if (area === undefined) target = homePath;
  else if (area === "login") target = session ? homePath : null;
  else if (isRole(area)) target = !session ? loginPath : session.role !== area ? homePath : null;

  if (!target && !hasLang) target = `/${lang}/${rest.join("/")}`;
  if (!target) return;

  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and files with an extension (favicon, images).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
