"use server";

import { redirect } from "next/navigation";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { startAttempt, submitAttempt } from "@/lib/api";
import { requireActionUser } from "@/lib/auth";
import { afterWrite } from "./after-write";

/** Record that the student opened a live exam (for the teacher's "started" count). */
export async function startExam(examId: string): Promise<boolean> {
  const user = await requireActionUser("student");
  return Boolean(await startAttempt(String(examId), user.id));
}

/**
 * Mark the exam and go to the result. Returns only on failure; on success
 * it redirects, and the result page clears the answers saved on the device.
 */
export async function submitExam(
  lang: string,
  examId: string,
  selections: Record<string, string | null>,
  elapsedSec: number,
): Promise<{ ok: false }> {
  const user = await requireActionUser("student");
  const clean: Record<string, string | null> = {};
  for (const [questionId, optionId] of Object.entries(selections ?? {})) {
    if (typeof questionId === "string") clean[questionId] = typeof optionId === "string" ? optionId : null;
  }
  const attempt = await submitAttempt(String(examId), user.id, clean, Number(elapsedSec) || 0);
  if (!attempt) return { ok: false };
  afterWrite();
  const locale = hasLocale(lang) ? lang : defaultLocale;
  redirect(`/${locale}/student/exams/${encodeURIComponent(examId)}/result`);
}
