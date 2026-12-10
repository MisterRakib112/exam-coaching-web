import type { Answer } from "@/types";
import { exams } from "./exams";
import { questions } from "./questions";

/*
 * Answer sheets, one character per question in the exam's question order.
 *
 * letterSheets: the option picked, a–d, or "-" for skipped.
 *   Keys: e-phy-01 = "bccbabdc", e-hm-01 = "cabbdbc".
 * outcomeSheets: c = correct, w = wrong (the next option is picked),
 *   s = skipped. Easier to write when shaping a student's story.
 *
 * Stories the data tells:
 *   u-s01 (Nusrat, the demo student) — weak in acceleration, equations of
 *     motion, factor theorem and logarithms; has not taken the live exam.
 *   u-s02 (Tanvir, her friend) — weak in force, strong in maths.
 *   u-s04 — marks falling across the last three exams (at risk).
 *   u-s10 — missed two exams in a row (at risk).
 *   u-s07 — hides their name on leaderboards (see mocks/settings.ts).
 */
export const letterSheets: Record<string, Record<string, string>> = {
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
    "u-s04": "cabbaba",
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

export const outcomeSheets: Record<string, Record<string, string>> = {
  // speed, speed, acceleration, friction, friction, Newton
  "e-phy-00": {
    "u-s01": "ccwcsc",
    "u-s02": "cccwwc",
    "u-s03": "cccccc",
    "u-s04": "ccccwc",
    "u-s05": "cwcccc",
    "u-s06": "ccccsc",
    "u-s07": "cccccw",
    "u-s08": "ccscwc",
    "u-s09": "wcccwc",
    "u-s10": "cccwcc",
    "u-s11": "ccwwcs",
    "u-s12": "cwwccc",
  },
  // atom, configuration, isotope, groups, mole, isotope — u-s10 absent
  "e-chem-00": {
    "u-s01": "cccwcc",
    "u-s02": "cccccc",
    "u-s03": "ccccwc",
    "u-s04": "cccccc",
    "u-s05": "cwcccc",
    "u-s06": "ccwccc",
    "u-s07": "cccscc",
    "u-s08": "ccccsc",
    "u-s09": "cwccwc",
    "u-s11": "ccwcwc",
    "u-s12": "cscwcc",
  },
  // polynomial, trig ratio, trig identity, indices, logarithm, factor theorem — u-s10 absent
  "e-hm-00": {
    "u-s01": "ccccww",
    "u-s02": "cccccc",
    "u-s03": "cccccc",
    "u-s04": "cccccc",
    "u-s05": "ccwccc",
    "u-s06": "cccccs",
    "u-s07": "ccccwc",
    "u-s08": "cwcccc",
    "u-s09": "ccwcwc",
    "u-s11": "cccccw",
    "u-s12": "ccscwc",
  },
  // The live exam: two students have already submitted.
  "e-chem-01": {
    "u-s02": "cccwccc",
    "u-s03": "ccccccw",
  },
};

/** Started the live exam but not submitted yet (attempt without answers). */
export const inProgress: Record<string, string[]> = {
  "e-chem-01": ["u-s04", "u-s05", "u-s06"],
};

const OPTION_IDS = ["a", "b", "c", "d"];

function outcomeToLetters(examId: string, sheet: string): string {
  const exam = exams.find((e) => e.id === examId)!;
  return [...sheet]
    .map((outcome, i) => {
      const correct = questions.find((q) => q.id === exam.questionIds[i])!.correctOptionId;
      if (outcome === "c") return correct;
      if (outcome === "s") return "-";
      return OPTION_IDS[(OPTION_IDS.indexOf(correct) + 1) % OPTION_IDS.length];
    })
    .join("");
}

/** Every submitted sheet as letters: examId → userId → "bcaa-cdc". */
export const answerSheets: Record<string, Record<string, string>> = { ...letterSheets };
for (const [examId, sheets] of Object.entries(outcomeSheets)) {
  answerSheets[examId] = Object.fromEntries(
    Object.entries(sheets).map(([userId, sheet]) => [userId, outcomeToLetters(examId, sheet)]),
  );
}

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
