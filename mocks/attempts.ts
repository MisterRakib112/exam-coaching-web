import type { Attempt } from "@/types";
import { answerSheets, answers, attemptId, inProgress } from "./answers";
import { exams } from "./exams";
import { questions } from "./questions";

const addMinutes = (iso: string, minutes: number) =>
  new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();

/** Score = marks for correct answers − negative mark per wrong answer. */
function scoreFor(id: string, negativeMark: number): number {
  let score = 0;
  for (const a of answers) {
    if (a.attemptId !== id || a.selectedOptionId === null) continue;
    const marks = questions.find((q) => q.id === a.questionId)!.marks;
    score += a.isCorrect ? marks : -negativeMark;
  }
  return score;
}

function buildAttempts(): Attempt[] {
  const out: Attempt[] = [];
  for (const [examId, sheets] of Object.entries(answerSheets)) {
    const exam = exams.find((e) => e.id === examId)!;
    Object.keys(sheets).forEach((userId, i) => {
      const id = attemptId(examId, userId);
      const startedAt = addMinutes(exam.startsAt, i % 3);
      out.push({
        id,
        examId,
        userId,
        startedAt,
        submittedAt: addMinutes(startedAt, exam.durationMinutes - 2 - (i % 5)),
        score: scoreFor(id, exam.negativeMark),
      });
    });
  }
  for (const [examId, userIds] of Object.entries(inProgress)) {
    const exam = exams.find((e) => e.id === examId)!;
    userIds.forEach((userId, i) => {
      out.push({
        id: attemptId(examId, userId),
        examId,
        userId,
        startedAt: addMinutes(exam.startsAt, 20 + i * 2),
        score: 0,
      });
    });
  }
  return out;
}

export const attempts: Attempt[] = buildAttempts();
