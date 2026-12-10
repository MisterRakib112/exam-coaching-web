"use server";

import { redirect } from "next/navigation";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/api";
import { requireActionUser } from "@/lib/auth";
import { afterWrite } from "./after-write";

/** Mark a notification read and open the page it is about. */
export async function openNotification(lang: string, id: string): Promise<void> {
  const user = await requireActionUser("student");
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const href = await markNotificationRead(user.id, String(id));
  // Also refreshes the bell's unread count in the student layout.
  afterWrite();
  // Only follow in-app paths.
  redirect(`/${locale}${href && href.startsWith("/student") ? href : "/student/notifications"}`);
}

/** `lang` is bound by the form for symmetry with openNotification; the page stays where it is. */
export async function markAllRead(lang: string): Promise<void> {
  void lang;
  const user = await requireActionUser("student");
  await markAllNotificationsRead(user.id);
  afterWrite();
}
