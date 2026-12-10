import type { Dictionary } from "@/i18n";
import type { PracticeRunnerLabels } from "./practice-runner";

/** The strings PracticeRunner needs, picked from the dictionary on the server. */
export function practiceLabels(t: Dictionary): PracticeRunnerLabels {
  return {
    ...t.practice,
    questionOf: t.examTake.questionOf,
    options: t.examTake.options,
    explanation: t.result.explanation,
    next: t.actions.next,
    seeSummary: t.actions.seeSummary,
    streakNow: t.review.streakNow,
    streakNowOne: t.review.streakNowOne,
    rightLabel: t.resultPage.right,
    wrongLabel: t.resultPage.wrong,
  };
}
