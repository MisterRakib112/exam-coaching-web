import "server-only";

import type { ExamQuestion, PracticeAnswer, PracticeMode, Question, Streak, Subject, Topic, TopicStat } from "@/types";
import { toExamQuestion, topicStatsFor } from "./exams";
import { addDays, batchIdOf, copy, dayKey, daysBetween, db, newId, nowIso, questionById, todayKey, topicPathOf } from "./shared";

/** Every answer a student has given: submitted exams plus practice and review. */
function allAnswersOf(userId: string) {
  const attemptIds = new Set(db.attempts.filter((a) => a.userId === userId && a.submittedAt).map((a) => a.id));
  const fromExams = db.answers
    .filter((a) => attemptIds.has(a.attemptId))
    .map((a) => ({
      questionId: a.questionId,
      isCorrect: a.isCorrect,
      at: db.attempts.find((t) => t.id === a.attemptId)!.submittedAt!,
    }));
  const fromPractice = db.practiceAnswers
    .filter((p) => p.userId === userId)
    .map((p) => ({ questionId: p.questionId, isCorrect: p.isCorrect, at: p.answeredAt }));
  return [...fromExams, ...fromPractice];
}

/** Accuracy per topic from exams and practice, weakest first. */
export async function getTopicStats(userId: string): Promise<TopicStat[]> {
  return topicStatsFor(allAnswersOf(userId));
}

/** Topics under `threshold` (default 60%), weakest first. */
export async function getWeakTopics(userId: string, threshold = 0.6): Promise<TopicStat[]> {
  return (await getTopicStats(userId)).filter((s) => s.accuracy < threshold);
}

// ---------------------------------------------------------------- practice

function mediumOf(userId: string) {
  const batchId = batchIdOf(userId);
  return db.batches.find((b) => b.id === batchId)?.medium;
}

/**
 * Practice questions for a topic, in one language. Pass the student's
 * `userId` and the language defaults to their batch medium (not the UI
 * language); pass `language` to override. With neither, returns all.
 */
export async function getTopicQuestions(
  topicId: string,
  options: { language?: "bn" | "en"; userId?: string } = {},
): Promise<Question[]> {
  const language = options.language ?? (options.userId ? mediumOf(options.userId) : undefined);
  return copy(db.questions.filter((q) => q.topicId === topicId && (!language || q.language === language)));
}

/**
 * Up to `limit` practice questions for a topic in the student's medium,
 * without answers: never-answered ones first, then ones they got wrong.
 */
export async function getPracticeSet(topicId: string, userId: string, limit = 10): Promise<ExamQuestion[]> {
  const medium = mediumOf(userId);
  const history = allAnswersOf(userId);
  const seen = new Set(history.map((a) => a.questionId));
  const wrong = new Set(history.filter((a) => !a.isCorrect).map((a) => a.questionId));
  const rank = (q: Question) => (!seen.has(q.id) ? 0 : wrong.has(q.id) ? 1 : 2);
  return db.questions
    .filter((q) => q.topicId === topicId && q.language === medium)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, limit)
    .map(toExamQuestion);
}

export interface Mistake {
  question: Question;
  /** The wrong option picked most recently, or null if skipped in an exam. */
  selectedOptionId: string | null;
  answeredAt: string;
  subject: Subject;
}

/**
 * The mistake book: every question whose most recent answer (exam or
 * practice) was wrong or skipped. It leaves the book once answered right.
 */
export async function getMistakes(userId: string): Promise<Mistake[]> {
  const latest = new Map<string, { selectedOptionId: string | null; isCorrect: boolean; at: string }>();
  const attemptIds = new Set(db.attempts.filter((a) => a.userId === userId && a.submittedAt).map((a) => a.id));
  const entries = [
    ...db.answers
      .filter((a) => attemptIds.has(a.attemptId))
      .map((a) => ({
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        isCorrect: a.isCorrect,
        at: db.attempts.find((t) => t.id === a.attemptId)!.submittedAt!,
      })),
    ...db.practiceAnswers
      .filter((p) => p.userId === userId)
      .map((p) => ({ questionId: p.questionId, selectedOptionId: p.selectedOptionId, isCorrect: p.isCorrect, at: p.answeredAt })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  for (const e of entries) latest.set(e.questionId, e);

  return [...latest.entries()]
    .filter(([, e]) => !e.isCorrect)
    .map(([questionId, e]) => {
      const question = questionById(questionId)!;
      return {
        question: copy(question),
        selectedOptionId: e.selectedOptionId,
        answeredAt: e.at,
        subject: copy(topicPathOf(question.topicId)!.subject),
      };
    })
    .sort((a, b) => b.answeredAt.localeCompare(a.answeredAt));
}

/** The mistakes of one subject as a practice set (no answers). */
export async function getMistakeSet(userId: string, subjectId: string): Promise<ExamQuestion[]> {
  return (await getMistakes(userId))
    .filter((m) => m.subject.id === subjectId)
    .map((m) => toExamQuestion(m.question));
}

/** Save one practice/review answer and return what the screen needs to give feedback. */
export async function recordPracticeAnswer(
  userId: string,
  questionId: string,
  selectedOptionId: string,
  mode: PracticeMode,
): Promise<{ answer: PracticeAnswer; correctOptionId: string; explanation: string } | null> {
  const question = questionById(questionId);
  if (!question || !question.options.some((o) => o.id === selectedOptionId)) return null;
  const answer: PracticeAnswer = {
    id: newId("pr"),
    userId,
    questionId,
    selectedOptionId,
    isCorrect: selectedOptionId === question.correctOptionId,
    answeredAt: nowIso(),
    mode,
  };
  db.practiceAnswers.push(answer);
  return { answer: copy(answer), correctOptionId: question.correctOptionId, explanation: question.explanation };
}

// ---------------------------------------------------------------- streak and daily review

/** The daily-review streak: days in a row ending today, or yesterday if today is not done yet. */
export async function getStreak(userId: string): Promise<Streak> {
  const days = new Set(db.reviewDays[userId] ?? []);
  const today = todayKey();
  const doneToday = days.has(today);
  let day = doneToday ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return { days: count, doneToday };
}

/** Review a topic again 1, 3, 7, 14 and 30 days after it was first practised. */
export const REVIEW_GAPS = [1, 3, 7, 14, 30];
const REVIEW_MIN = 5;
const REVIEW_MAX = 10;

export interface DailyReview {
  questions: Question[];
  /** Topics whose review day is today. */
  dueTopics: Topic[];
  doneToday: boolean;
  /** False if the student has never practised, so there is nothing to review. */
  hasHistory: boolean;
}

/**
 * Today's review: questions from topics whose gap since first practice is
 * 1, 3, 7, 14 or 30 days, up to 3 per topic (ones answered wrong first),
 * topped up to 5 from other practised topics, at most 10.
 */
export async function getDailyReview(userId: string): Promise<DailyReview> {
  const medium = mediumOf(userId);
  const mine = db.practiceAnswers.filter((p) => p.userId === userId);
  const firstDay = new Map<string, string>();
  for (const p of [...mine].sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))) {
    const topicId = questionById(p.questionId)?.topicId;
    if (topicId && !firstDay.has(topicId)) firstDay.set(topicId, dayKey(p.answeredAt));
  }
  const today = todayKey();
  const due = [...firstDay.entries()]
    .filter(([, day]) => REVIEW_GAPS.includes(daysBetween(day, today)))
    .map(([topicId]) => topicId);
  const others = [...firstDay.entries()]
    .filter(([topicId]) => !due.includes(topicId))
    .sort((a, b) => b[1].localeCompare(a[1]))
    .map(([topicId]) => topicId);

  const wrongBefore = new Set(mine.filter((p) => !p.isCorrect).map((p) => p.questionId));
  const pick = (topicId: string, max: number) =>
    db.questions
      .filter((q) => q.topicId === topicId && q.language === medium)
      .sort((a, b) => Number(wrongBefore.has(b.id)) - Number(wrongBefore.has(a.id)))
      .slice(0, max);

  const chosen: Question[] = [];
  for (const topicId of due) chosen.push(...pick(topicId, 3));
  for (const topicId of others) {
    if (chosen.length >= REVIEW_MIN) break;
    chosen.push(...pick(topicId, REVIEW_MIN - chosen.length));
  }

  return {
    questions: copy(chosen.slice(0, REVIEW_MAX)),
    dueTopics: copy(due.map((id) => db.topics.find((t) => t.id === id)!)),
    doneToday: (db.reviewDays[userId] ?? []).includes(today),
    hasHistory: firstDay.size > 0,
  };
}

/** Finishing today's review keeps (or starts) the streak. */
export async function completeDailyReview(userId: string): Promise<Streak> {
  const today = todayKey();
  const days = (db.reviewDays[userId] ??= []);
  if (!days.includes(today)) days.push(today);
  return getStreak(userId);
}

// ---------------------------------------------------------------- mastery

export type MasteryLevel = "notStarted" | "weak" | "gettingThere" | "strong";

export interface MasterySubject {
  subject: Subject;
  topics: { topic: Topic; level: MasteryLevel; correct: number; total: number }[];
}

/** Under 50% right = weak, 50–79% = getting there, 80%+ = strong, no answers = not started. */
export function masteryLevel(correct: number, total: number): MasteryLevel {
  if (total === 0) return "notStarted";
  const share = correct / total;
  return share < 0.5 ? "weak" : share < 0.8 ? "gettingThere" : "strong";
}

/** Every topic of the student's subjects (book order) with its mastery level. */
export async function getMasteryMap(userId: string): Promise<MasterySubject[]> {
  const stats = topicStatsFor(allAnswersOf(userId));
  const batch = db.batches.find((b) => b.id === batchIdOf(userId));
  if (!batch) return [];
  return batch.subjectIds.map((subjectId) => {
    const chapters = db.chapters.filter((c) => c.subjectId === subjectId).sort((a, b) => a.order - b.order);
    return {
      subject: copy(db.subjects.find((s) => s.id === subjectId)!),
      topics: chapters.flatMap((chapter) =>
        db.topics
          .filter((t) => t.chapterId === chapter.id)
          .map((topic) => {
            const stat = stats.find((x) => x.topic.id === topic.id);
            const correct = stat?.correct ?? 0;
            const total = stat?.total ?? 0;
            return { topic: copy(topic), level: masteryLevel(correct, total), correct, total };
          }),
      ),
    };
  });
}
