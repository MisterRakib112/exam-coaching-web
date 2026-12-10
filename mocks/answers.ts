import type { Answer } from "@/types";
import { exams } from "./exams";
import { questions } from "./questions";

/*
 * Answer sheets for the finished exams, one letter per question in the
 * exam's question order: a–d = option picked, "-" = skipped.
 *
 * Shaped so the core loop has something to show:
 *   u-s01 (you)    — weak in acceleration, equations of motion,
 *                    factor theorem and logarithms
 *   u-s02 (friend) — weak in force, strong in maths
 *
 * Keys: e-phy-01 = "bccbabdc", e-hm-01 = "cabbdbc"
 */
export const answerSheets: Record<string, Record<string, string>> = {
  "e-phy-01": {
    "u-s01": "bcaa-cdc",
    "u-s02": "bccbabab",
    "u-s03": "bccbabdc",
    "u-s04": "bccbabd-",
    "u-s05": "bacbabdc",
    "u-s06": "bccaabdc",
    "u-s07": "accbabac",
    "u-s08": "bcc-ab-c",
    "u-s09": "dccbcbdc",
    "u-s10": "bcabaadc",
    "u-s11": "a-cbcbdd",
    "u-s12": "bbabcadc",
  },
  "e-hm-01": {
    "u-s01": "cbabdba",
    "u-s02": "cabbdbc",
    "u-s03": "cab-dbc",
    "u-s04": "cabbabc",
    "u-s05": "cdbbdbc",
    "u-s06": "cabbd-c",
    "u-s07": "babbdbb",
    "u-s08": "cabcdbc",
    "u-s09": "ca-bdba",
    "u-s10": "cbbbddc",
    "u-s11": "dabbdbc",
    "u-s12": "cab-d-c",
  },
};

export const attemptId = (examId: string, userId: string) => `att-${examId}-${userId}`;

function buildAnswers(): Answer[] {
  const out: Answer[] = [];
  for (const [examId, sheets] of Object.entries(answerSheets)) {
    const exam = exams.find((e) => e.id === examId)!;
    Object.entries(sheets).forEach(([userId, sheet], studentIndex) => {
      exam.questionIds.forEach((questionId, qIndex) => {
        const question = questions.find((q) => q.id === questionId)!;
        const letter = sheet[qIndex];
        const selectedOptionId = letter === "-" ? null : letter;
        out.push({
          id: `ans-${examId}-${userId}-${questionId}`,
          attemptId: attemptId(examId, userId),
          questionId,
          selectedOptionId,
          isCorrect: selectedOptionId === question.correctOptionId,
          // Deterministic spread between 20 and 99 seconds.
          timeSpentSec: 20 + ((studentIndex * 37 + qIndex * 13) % 80),
        });
      });
    });
  }
  return out;
}

export const answers: Answer[] = buildAnswers();
