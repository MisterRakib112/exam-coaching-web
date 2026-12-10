import "server-only";

import { db } from "@/lib/mock-db";
import type { Exam, ExamStatus, ExamWithStatus, Question } from "@/types";

export { db, newId } from "@/lib/mock-db";

/** Return copies so callers can never change the mock store by accident. */
export const copy = <T>(value: T): T => structuredClone(value);

/** "Now" in the mock world (frozen, see mocks/session.ts). */
export const nowIso = () => db.MOCK_NOW;
export const nowMs = () => new Date(db.MOCK_NOW).getTime();

export function statusOf(exam: Exam): ExamStatus {
  const t = nowMs();
  if (t < new Date(exam.startsAt).getTime()) return "upcoming";
  if (t < new Date(exam.endsAt).getTime()) return "live";
  return "finished";
}

export const withStatus = (exam: Exam): ExamWithStatus => ({ ...copy(exam), status: statusOf(exam) });

/** The calendar day in Dhaka for a timestamp: "2026-12-11". */
export function dayKey(iso: string): string {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

export const todayKey = () => dayKey(nowIso());

/** Whole days from one day key to another ("2026-12-10" → "2026-12-11" = 1). */
export function daysBetween(fromDay: string, toDay: string): number {
  return Math.round((Date.parse(toDay) - Date.parse(fromDay)) / 86_400_000);
}

export function addDays(day: string, days: number): string {
  return new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);
}

/** A student's batch (students belong to exactly one). */
export function batchIdOf(userId: string): string | undefined {
  return db.users.find((u) => u.id === userId)?.batchIds[0];
}

export function questionById(id: string): Question | undefined {
  return db.questions.find((q) => q.id === id);
}

export function topicPathOf(topicId: string) {
  const topic = db.topics.find((t) => t.id === topicId);
  const chapter = topic && db.chapters.find((c) => c.id === topic.chapterId);
  const subject = chapter && db.subjects.find((s) => s.id === chapter.subjectId);
  return topic && chapter && subject ? { topic, chapter, subject } : null;
}

/** Percentage 0–100 (0 when out of 0). */
export const percent = (value: number, outOf: number) => (outOf > 0 ? (value / outOf) * 100 : 0);

/** Small stable hash for deterministic shuffles. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Same seed → same order. */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  const out = [...items];
  let state = hash(seed) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    state = Math.imul(state ^ (state >>> 15), 2246822507) >>> 0;
    state = Math.imul(state ^ (state >>> 13), 3266489909) >>> 0;
    const j = state % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
