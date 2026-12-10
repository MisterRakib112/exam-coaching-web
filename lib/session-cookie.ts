/**
 * Session cookie format, shared by proxy.ts (quick redirects) and
 * lib/auth.ts (the real check). No server-only imports, so Proxy can use it.
 *
 * MOCK ONLY: the value is plain "role:userId" and is NOT signed, so anyone
 * could forge it. Replace with an encrypted session (for example
 * iron-session) when the real backend exists.
 */
import type { Role } from "@/types";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

export const roles = ["student", "teacher", "admin"] as const satisfies readonly Role[];

export function isRole(value: string | undefined): value is Role {
  return value !== undefined && (roles as readonly string[]).includes(value);
}

export interface Session {
  role: Role;
  userId: string;
}

export function encodeSession(session: Session): string {
  return `${session.role}:${session.userId}`;
}

export function parseSession(value: string | undefined): Session | null {
  if (!value) return null;
  const [role, userId] = value.split(":");
  return isRole(role) && userId ? { role, userId } : null;
}
