import type { PracticeAnswer } from "@/types";
import { questions } from "./questions";

/*
 * Practice history (outside exams). Nusrat's first-practice dates are set
 * so today's daily review (11 Dec) has topics due at 1, 3, 7 and 14 days:
 *   speed (10 Dec, 1 day), polynomials (8 Dec, 3), atoms (4 Dec, 7),
 *   Newton's laws (27 Nov, 14). Acceleration (9 Dec) and logarithms (6 Dec)
 *   are not due today.
 */
function p(userId: string, questionId: string, selectedOptionId: string, answeredAt: string): PracticeAnswer {
  const question = questions.find((q) => q.id === questionId);
  if (!question) throw new Error(`Mock practice: unknown question ${questionId}`);
  return {
    id: `pr-${userId}-${questionId}-${answeredAt.slice(0, 10)}`,
    userId,
    questionId,
    selectedOptionId,
    isCorrect: selectedOptionId === question.correctOptionId,
    answeredAt,
    mode: "practice",
  };
}

export const practiceAnswers: PracticeAnswer[] = [
  p("u-s01", "q-phy-07-bn", "d", "2026-11-27T20:00:00+06:00"),
  p("u-s01", "q-phy-15-bn", "b", "2026-11-27T20:02:00+06:00"),
  p("u-s01", "q-chem-01-bn", "b", "2026-12-04T19:30:00+06:00"),
  p("u-s01", "q-chem-08-bn", "b", "2026-12-04T19:32:00+06:00"),
  p("u-s01", "q-hm-07-bn", "a", "2026-12-06T20:00:00+06:00"),
  p("u-s01", "q-hm-12-bn", "b", "2026-12-06T20:02:00+06:00"),
  p("u-s01", "q-hm-01-bn", "c", "2026-12-08T21:00:00+06:00"),
  p("u-s01", "q-hm-08-bn", "b", "2026-12-08T21:02:00+06:00"),
  p("u-s01", "q-phy-03-bn", "a", "2026-12-09T20:00:00+06:00"),
  p("u-s01", "q-phy-04-bn", "b", "2026-12-09T20:02:00+06:00"),
  p("u-s01", "q-phy-17-bn", "a", "2026-12-09T20:04:00+06:00"),
  p("u-s01", "q-phy-01-bn", "b", "2026-12-10T20:00:00+06:00"),
  p("u-s01", "q-phy-02-bn", "c", "2026-12-10T20:02:00+06:00"),

  p("u-s02", "q-phy-07-bn", "a", "2026-12-07T19:00:00+06:00"),
  p("u-s02", "q-phy-16-bn", "a", "2026-12-07T19:02:00+06:00"),
  p("u-s02", "q-chem-02-bn", "a", "2026-12-09T19:00:00+06:00"),
];

/**
 * Days (Dhaka dates) on which each student finished the daily review.
 * The streak is the run of such days ending today or yesterday.
 * Nusrat: 5–10 Dec = 6 days, today not done yet ("streak about to break").
 */
export const reviewDays: Record<string, string[]> = {
  "u-s01": ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"],
  "u-s02": [
    "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06",
    "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11",
  ],
  "u-s03": ["2026-12-09", "2026-12-10", "2026-12-11"],
  "u-s05": ["2026-12-10"],
};
