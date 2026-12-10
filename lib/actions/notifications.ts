"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/api";
import { requireActionUser } from "@/lib/auth";

/** Mark a notification read and open the page it is about. */
export async function openNotification(lang: string, id: string): Promise<void> {
  const user = await requireActionUser("student");
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const href = await markNotificationRead(user.id, String(id));
  // The bell's unread count lives in the student layout.
  revalidatePath(`/${locale}/student`, "layout");
  // Only follow in-app paths.
  redirect(`/${locale}${href && href.startsWith("/student") ? href : "/student/notifications"}`);
}

export async function markAllRead(lang: string): Promise<void> {
  const user = await requireActionUser("student");
  const locale = hasLocale(lang) ? lang : defaultLocale;
  await markAllNotificationsRead(user.id);
  revalidatePath(`/${locale}/student`, "layout");
}
