"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { login as checkLogin } from "@/lib/api";
import { encodeSession, SESSION_COOKIE, SESSION_MAX_AGE } from "./session-cookie";

export type LoginError = "invalidPhone" | "passwordRequired" | "wrongCredentials";

export interface LoginState {
  /** A key into the `auth.errors` dictionary, never display text. */
  error?: LoginError;
  /** What the user typed, so the phone field keeps it after an error. */
  phone?: string;
}

/**
 * Accepts Bangla digits, spaces, dashes and a +880 / 880 prefix.
 * "+৮৮০ ১৭১১-০০০০০১" → "01711000001".
 */
function normalisePhone(raw: string): string {
  let phone = raw
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[\s-]/g, "");
  if (phone.startsWith("+880")) phone = "0" + phone.slice(4);
  else if (phone.startsWith("880")) phone = "0" + phone.slice(3);
  return phone;
}

const BD_MOBILE = /^01[3-9]\d{8}$/;

/** MOCK login. On success sets the session cookie and goes to the role's home. */
export async function login(
  lang: string,
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");
  const phone = normalisePhone(rawPhone);

  if (!BD_MOBILE.test(phone)) return { error: "invalidPhone", phone: rawPhone };
  if (!password) return { error: "passwordRequired", phone: rawPhone };

  const user = await checkLogin(phone, password);
  if (!user) return { error: "wrongCredentials", phone: rawPhone };

  (await cookies()).set(SESSION_COOKIE, encodeSession({ role: user.role, userId: user.id }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect(`/${locale}/${user.role}`);
}

export async function logout(lang: string): Promise<void> {
  const locale = hasLocale(lang) ? lang : defaultLocale;
  (await cookies()).delete(SESSION_COOKIE);
  redirect(`/${locale}/login`);
}
