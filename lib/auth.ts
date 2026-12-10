import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { lang } from "next/root-params";
import { cache } from "react";
import { getUser } from "@/lib/api";
import type { Role, User } from "@/types";
import { parseSession, SESSION_COOKIE } from "./session-cookie";

/*
 * Who is logged in. Reading the cookie happens at request time, so any
 * component that calls these must sit inside a <Suspense> boundary
 * (Cache Components rule). Proxy does quick redirects first; these are
 * the real checks, close to the data.
 */

/** The session from the cookie, or null. Cached for one request. */
export const getSession = cache(async () =>
  parseSession((await cookies()).get(SESSION_COOKIE)?.value),
);

/** The logged-in user, or null. Cached for one request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await getSession();
  if (!session) return null;
  const user = await getUser(session.userId);
  return user && user.role === session.role ? user : null;
});

/**
 * For Server Actions (which cannot read the URL's language): the logged-in
 * user with `role`, or an error. Never trust the client; call this first.
 */
export async function requireActionUser(role: Role): Promise<User> {
  const user = await getCurrentUser();
  if (!user || user.role !== role) throw new Error("Not allowed");
  return user;
}

/**
 * The logged-in user. Logged out → login page. With `role`, a user with
 * another role is sent to their own home page.
 */
export async function requireUser(role?: Role): Promise<User> {
  const user = await getCurrentUser();
  const locale = await lang();
  if (!user) redirect(`/${locale}/login`);
  if (role && user.role !== role) redirect(`/${locale}/${user.role}`);
  return user;
}
