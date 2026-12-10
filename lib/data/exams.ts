import "server-only";

import type {
  Answer,
  Attempt,
  ExamQuestion,
  ExamResult,
  ExamStatus,
  ExamWithStatus,
  LatestResult,
  MeritRow,
  Question,
  StudentExamItem,
  Subject,
  TopicStat,
} from "@/types";
import { batchIdOf, copy, db, newId, nowIso, percent, questionById, seededShuffle, statusOf, withStatus } from "./shared";

// ---------------------------------------------------------------- exams

/** "Now" in the mock world, for countdowns ("starts in 7 days"). */
export async function getNow(): Promise<string> {
  return nowIso();
}

export async function getExams(
  filter: { batchId?: string; subjectId?: string; status?: ExamStatus } = {},
): Promise<ExamWithStatus[]> {
  return db.exams
    .map(withStatus)
    .filter(
      (e) =>
        (!filter.batchId || e.batchId === filter.batchId) &&
        (!filter.subjectId || e.subjectId === filter.subjectId) &&
        (!filter.status || e.status === filter.status),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function getExam(id: string): Promise<ExamWithStatus | null> {
  const exam = db.exams.find((e) => e.id === id);
  return exam ? withStatus(exam) : null;
}

/** The exams of a student's batch, each with the student's attempt state. */
export async function getStudentExams(userId: string): Promise<StudentExamItem[]> {
  const batchId = batchIdOf(userId);
  if (!batchId) return [];
  const exams = await getExams({ batchId });
  return exams.map((exam) => {
    const attempt = db.attempts.find((a) => a.examId === exam.id && a.userId === userId);
    return {
      exam,
      subject: copy(db.subjects.find((s) => s.id === exam.subjectId)!),
      attemptState: !attempt ? "notStarted" : attempt.submittedAt ? "submitted" : "inProgress",
      ...(attempt ? { attempt: copy(attempt) } : {}),
    };
  });
}

/** One exam for one student, or null if it is not in their batch. */
export async function getStudentExam(examId: string, userId: string): Promise<StudentExamItem | null> {
  return (await getStudentExams(userId)).find((item) => item.exam.id === examId) ?? null;
}

// ---------------------------------------------------------------- questions

/** A question without its answer and explanation, safe to send to the browser before answering. */
export function toExamQuestion(q: Question): ExamQuestion {
  return {
    id: q.id,
    language: q.language,
    ...(q.pairId ? { pairId: q.pairId } : {}),
    topicId: q.topicId,
    stem: q.stem,
    options: copy(q.options),
    difficulty: q.difficulty,
    marks: q.marks,
  };
}

/**
 * For result/review screens only: the exam's own questions with answers
 * and explanations, in exam order. These are exactly the questions the
 * student answered, so match answers to them by `Answer.questionId`.
 */
export async function getResultQuestions(examId: string): Promise<Question[]> {
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam) return [];
  return copy(exam.questionIds.map((id) => questionById(id)!).filter(Boolean));
}

/**
 * For the exam screen: the exam's own questions WITHOUT answers or
 * explanations, always in the batch's medium. With `shuffle` on, each
 * student gets their own fixed order.
 */
export async function getExamQuestions(examId: string, userId?: string): Promise<ExamQuestion[]> {
  const exam = db.exams.find((e) => e.id === examId);
  const questions = (await getResultQuestions(examId)).map(toExamQuestion);
  return exam?.shuffle && userId ? seededShuffle(questions, `${examId}:${userId}`) : questions;
}

// ---------------------------------------------------------------- attempts

export async function getAttempts(filter: { examId?: string; userId?: string } = {}): Promise<Attempt[]> {
  return copy(
    db.attempts.filter(
      (a) => (!filter.examId || a.examId === filter.examId) && (!filter.userId || a.userId === filter.userId),
    ),
  );
}

export async function getAttempt(id: string): Promise<Attempt | null> {
  const attempt = db.attempts.find((a) => a.id === id);
  return attempt ? copy(attempt) : null;
}

/** The given user's attempt at an exam, if any. */
export async function getUserAttempt(examId: string, userId: string): Promise<Attempt | null> {
  const attempt = db.attempts.find((a) => a.examId === examId && a.userId === userId);
  return attempt ? copy(attempt) : null;
}

export async function getAnswers(attemptId: string): Promise<Answer[]> {
  return copy(db.answers.filter((a) => a.attemptId === attemptId));
}

/**
 * Record that a student opened a live exam (teachers see the "started"
 * count). Safe to call again. Returns null if the exam is not live for them.
 */
export async function startAttempt(examId: string, userId: string): Promise<Attempt | null> {
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam || statusOf(exam) !== "live" || batchIdOf(userId) !== exam.batchId) return null;
  let attempt = db.attempts.find((a) => a.examId === examId && a.userId === userId);
  if (!attempt) {
    attempt = { id: newId("att"), examId, userId, startedAt: nowIso(), score: 0 };
    db.attempts.push(attempt);
  }
  return copy(attempt);
}

/**
 * Mark a live exam. `selections` maps question id → option id (or null
 * for skipped). Submitting twice returns the first result unchanged.
 */
export async function submitAttempt(
  examId: string,
  userId: string,
  selections: Record<string, string | null>,
  elapsedSec: number,
): Promise<Attempt | null> {
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam || statusOf(exam) !== "live" || batchIdOf(userId) !== exam.batchId) return null;

  let attempt = db.attempts.find((a) => a.examId === examId && a.userId === userId);
  if (attempt?.submittedAt) return copy(attempt);
  if (!attempt) {
    attempt = { id: newId("att"), examId, userId, startedAt: nowIso(), score: 0 };
    db.attempts.push(attempt);
  }

  const elapsed = Math.max(0, Math.min(Math.round(elapsedSec), exam.durationMinutes * 60));
  const perQuestion = Math.round(elapsed / Math.max(1, exam.questionIds.length));
  let score = 0;
  for (const questionId of exam.questionIds) {
    const question = questionById(questionId);
    if (!question) continue;
    const picked = selections[questionId] ?? null;
    const selectedOptionId = picked && question.options.some((o) => o.id === picked) ? picked : null;
    const isCorrect = selectedOptionId === question.correctOptionId;
    if (selectedOptionId) score += isCorrect ? question.marks : -exam.negativeMark;
    db.answers.push({
      id: newId("ans"),
      attemptId: attempt.id,
      questionId,
      selectedOptionId,
      isCorrect,
      timeSpentSec: perQuestion,
    });
  }
  attempt.score = score;
  attempt.submittedAt = new Date(new Date(attempt.startedAt).getTime() + elapsed * 1000).toISOString();
  return copy(attempt);
}

// ---------------------------------------------------------------- results

/**
 * Merit list for an exam: submitted attempts ranked by score.
 * Equal scores share a rank (1, 2, 2, 4); ties are listed by roll number.
 * `viewerId` (the logged-in user) decides which row is "me" and which is
 * "my friend"; teachers and admins pass nothing and see no highlights.
 */
export async function getMeritList(examId: string, viewerId?: string): Promise<MeritRow[]> {
  const friendId = viewerId ? db.friendOf[viewerId] : undefined;
  const rows = db.attempts
    .filter((a) => a.examId === examId && a.submittedAt)
    .map((attempt) => {
      const own = db.answers.filter((x) => x.attemptId === attempt.id);
      const skipped = own.filter((x) => x.selectedOptionId === null).length;
      const correct = own.filter((x) => x.isCorrect).length;
      return {
        rank: 0,
        user: db.users.find((u) => u.id === attempt.userId)!,
        attempt,
        correct,
        wrong: own.length - correct - skipped,
        skipped,
        isMe: viewerId !== undefined && attempt.userId === viewerId,
        isFriend: friendId !== undefined && attempt.userId === friendId,
        // Only other students see the name hidden; teachers (no viewerId) see everyone.
        nameHidden:
          viewerId !== undefined && attempt.userId !== viewerId && Boolean(db.settings[attempt.userId]?.hideName),
      };
    })
    .sort((a, b) => b.attempt.score - a.attempt.score || (a.user.roll ?? "").localeCompare(b.user.roll ?? ""));

  rows.forEach((row, i) => {
    row.rank = i > 0 && row.attempt.score === rows[i - 1].attempt.score ? rows[i - 1].rank : i + 1;
  });
  return copy(rows);
}

/** Correct / total per topic for a set of answers, weakest first. */
export function topicStatsFor(answers: { questionId: string; isCorrect: boolean }[]): TopicStat[] {
  const byTopic = new Map<string, { correct: number; total: number }>();
  for (const answer of answers) {
    const topicId = questionById(answer.questionId)?.topicId;
    if (!topicId) continue;
    const stat = byTopic.get(topicId) ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (answer.isCorrect) stat.correct += 1;
    byTopic.set(topicId, stat);
  }
  return [...byTopic.entries()]
    .map(([topicId, s]) => ({
      topic: copy(db.topics.find((t) => t.id === topicId)!),
      ...s,
      accuracy: s.correct / s.total,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

/** The result screen for one student's submitted attempt, or null. */
export async function getExamResult(examId: string, userId: string): Promise<ExamResult | null> {
  const exam = db.exams.find((e) => e.id === examId);
  const attempt = db.attempts.find((a) => a.examId === examId && a.userId === userId && a.submittedAt);
  if (!exam || !attempt) return null;

  const answers = db.answers.filter((a) => a.attemptId === attempt.id);
  const skipped = answers.filter((a) => a.selectedOptionId === null).length;
  const correct = answers.filter((a) => a.isCorrect).length;
  const merit = await getMeritList(examId, userId);
  const topics = topicStatsFor(answers);

  return {
    exam: withStatus(exam),
    subject: copy(db.subjects.find((s) => s.id === exam.subjectId)!),
    attempt: copy(attempt),
    questions: await getResultQuestions(examId),
    answers: copy(answers),
    correct,
    wrong: answers.length - correct - skipped,
    skipped,
    timeTakenSec: Math.round(
      (new Date(attempt.submittedAt!).getTime() - new Date(attempt.startedAt).getTime()) / 1000,
    ),
    rank: merit.find((r) => r.isMe)?.rank ?? 0,
    rankedCount: merit.length,
    topics,
    weakestTopic: topics[0] && topics[0].accuracy < 1 ? topics[0] : null,
  };
}

/** The student's most recent submitted exam, with rank. */
export async function getLatestResult(userId: string): Promise<LatestResult | null> {
  const attempt = db.attempts
    .filter((a) => a.userId === userId && a.submittedAt)
    .sort((a, b) => b.submittedAt!.localeCompare(a.submittedAt!))[0];
  if (!attempt) return null;
  const exam = db.exams.find((e) => e.id === attempt.examId)!;
  const merit = await getMeritList(exam.id, userId);
  return {
    exam: withStatus(exam),
    subject: copy(db.subjects.find((s) => s.id === exam.subjectId)!),
    attempt: copy(attempt),
    rank: merit.find((r) => r.isMe)?.rank ?? 0,
    rankedCount: merit.length,
  };
}

export interface HistoryItem {
  exam: ExamWithStatus;
  subject: Subject;
  attempt: Attempt;
  /** 0–100 */
  percent: number;
  rank: number;
  rankedCount: number;
}

/** Every exam the student submitted, oldest first, with percentage and rank. */
export async function getResultsHistory(userId: string): Promise<HistoryItem[]> {
  const attempts = db.attempts.filter((a) => a.userId === userId && a.submittedAt);
  const items = await Promise.all(
    attempts.map(async (attempt) => {
      const exam = db.exams.find((e) => e.id === attempt.examId)!;
      const merit = await getMeritList(exam.id, userId);
      return {
        exam: withStatus(exam),
        subject: copy(db.subjects.find((s) => s.id === exam.subjectId)!),
        attempt: copy(attempt),
        percent: Math.max(0, percent(attempt.score, exam.totalMarks)),
        rank: merit.find((r) => r.isMe)?.rank ?? 0,
        rankedCount: merit.length,
      };
    }),
  );
  return items.sort((a, b) => a.exam.startsAt.localeCompare(b.exam.startsAt));
}
