"use server";

import { updateSettings } from "@/lib/api";
import { requireActionUser } from "@/lib/auth";

/** Hide (or show) the student's name to other students on leaderboards and merit lists. */
export async function setHideName(hide: boolean): Promise<boolean> {
  const user = await requireActionUser("student");
  const saved = await updateSettings(user.id, { hideName: Boolean(hide) });
  return saved.hideName;
}
