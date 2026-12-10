"use server";

import { completeDailyReview, recordPracticeAnswer } from "@/lib/api";
import { requireActionUser } from "@/lib/auth";
import type { PracticeMode } from "@/types";

export interface PracticeFeedback {
  isCorrect: boolean;
  correctOptionId: string;
  explanation: string;
}

/** Save a practice or review answer and return the right answer and explanation. */
export async function answerPractice(
  questionId: string,
  optionId: string,
  mode: PracticeMode,
): Promise<PracticeFeedback | null> {
  const user = await requireActionUser("student");
  const saved = await recordPracticeAnswer(
    user.id,
    String(questionId),
    String(optionId),
    mode === "review" ? "review" : "practice",
  );
  return saved
    ? { isCorrect: saved.answer.isCorrect, correctOptionId: saved.correctOptionId, explanation: saved.explanation }
    : null;
}

/** Mark today's daily review as done; returns the new streak length. */
export async function finishReview(): Promise<number> {
  const user = await requireActionUser("student");
  return (await completeDailyReview(user.id)).days;
}
