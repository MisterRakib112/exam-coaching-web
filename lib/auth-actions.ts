"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { login as checkLogin } from "@/lib/api";
import { BD_MOBILE, normalisePhone } from "@/lib/phone";
import { encodeSession, SESSION_COOKIE, SESSION_MAX_AGE } from "./session-cookie";

export type LoginError = "invalidPhone" | "passwordRequired" | "wrongCredentials";

export interface LoginState {
  /** A key into the `auth.errors` dictionary, never display text. */
  error?: LoginError;
  /** What the user typed, so the phone field keeps it after an error. */
  phone?: string;
}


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
