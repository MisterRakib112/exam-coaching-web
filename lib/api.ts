/**
 * The app's only data source. Today it serves mock data from mocks/;
 * later each function becomes a real backend call with the same signature.
 * Components must never import from mocks/ or fetch directly.
 */
import * as db from "@/mocks";
import type {
  Answer,
  Attempt,
  Batch,
  Chapter,
  ExamQuestion,
  ExamStatus,
  ExamWithStatus,
  Exam,
  Language,
  MeritRow,
  Question,
  Role,
  Subject,
  Topic,
  TopicStat,
  User,
} from "@/types";

/** Return copies so callers can never mutate the mock "database". */
const copy = <T>(value: T): T => structuredClone(value);

function statusOf(exam: Exam, now = db.MOCK_NOW): ExamStatus {
  const t = new Date(now).getTime();
  if (t < new Date(exam.startsAt).getTime()) return "upcoming";
  if (t < new Date(exam.endsAt).getTime()) return "live";
  return "finished";
}

const withStatus = (exam: Exam): ExamWithStatus => ({ ...copy(exam), status: statusOf(exam) });

// ---------------------------------------------------------------- people

/**
 * MOCK login: the user with this phone and password, or null.
 * `phone` must already be normalised to 11 ASCII digits ("01XXXXXXXXX").
 * The logged-in user is read from the session cookie in lib/auth.ts.
 */
export async function login(phone: string, password: string): Promise<User | null> {
  const user = db.users.find((u) => u.phone === phone);
  return user && password === db.DEMO_PASSWORD ? copy(user) : null;
}

/** MOCK: one demo account per role (student, teacher, admin) for the login page. */
export async function getDemoAccounts(): Promise<{ users: User[]; password: string }> {
  const ids = ["u-s01", "u-t01", "u-a01"];
  return {
    users: copy(ids.map((id) => db.users.find((u) => u.id === id)!)),
    password: db.DEMO_PASSWORD,
  };
}

/** The friend a student compares against (green highlight), if any. */
export async function getFriend(userId: string): Promise<User | null> {
  const friend = db.users.find((u) => u.id === db.friendOf[userId]);
  return friend ? copy(friend) : null;
}

export async function getUser(id: string): Promise<User | null> {
  const user = db.users.find((u) => u.id === id);
  return user ? copy(user) : null;
}

export async function getUsers(filter: { role?: Role; batchId?: string } = {}): Promise<User[]> {
  return copy(
    db.users.filter(
      (u) =>
        (!filter.role || u.role === filter.role) &&
        (!filter.batchId || u.batchIds.includes(filter.batchId)),
    ),
  );
}

// ---------------------------------------------------------------- syllabus

export async function getBatches(): Promise<Batch[]> {
  return copy(db.batches);
}

export async function getBatch(id: string): Promise<Batch | null> {
  const batch = db.batches.find((b) => b.id === id);
  return batch ? copy(batch) : null;
}

export async function getSubjects(filter: { batchId?: string } = {}): Promise<Subject[]> {
  const batch = filter.batchId ? db.batches.find((b) => b.id === filter.batchId) : undefined;
  if (filter.batchId && !batch) return [];
  return copy(batch ? db.subjects.filter((s) => batch.subjectIds.includes(s.id)) : db.subjects);
}

export async function getChapters(subjectId: string): Promise<Chapter[]> {
  return copy(db.chapters.filter((c) => c.subjectId === subjectId).sort((a, b) => a.order - b.order));
}

export async function getTopics(chapterId: string): Promise<Topic[]> {
  return copy(db.topics.filter((t) => t.chapterId === chapterId));
}

export async function getTopic(id: string): Promise<Topic | null> {
  const topic = db.topics.find((t) => t.id === id);
  return topic ? copy(topic) : null;
}

// ---------------------------------------------------------------- exams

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

/**
 * For the exam screen: the exam's own questions in exam order, WITHOUT
 * answers or explanations. They are always in the batch's medium,
 * whatever the UI language is.
 */
export async function getExamQuestions(examId: string): Promise<ExamQuestion[]> {
  return (await getResultQuestions(examId)).map((q) => ({
    id: q.id,
    language: q.language,
    ...(q.pairId ? { pairId: q.pairId } : {}),
    topicId: q.topicId,
    stem: q.stem,
    options: q.options,
    difficulty: q.difficulty,
    marks: q.marks,
  }));
}

/**
 * For result/review screens only: the exam's own questions with answers
 * and explanations, in exam order. These are exactly the questions the
 * student answered, so match answers to them by `Answer.questionId`.
 */
export async function getResultQuestions(examId: string): Promise<Question[]> {
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam) return [];
  return copy(exam.questionIds.map((id) => db.questions.find((q) => q.id === id)!));
}

/**
 * The medium of a user's batch, or null if they have no batch (teachers
 * and admins can be in several). Students belong to one batch.
 */
export async function getUserMedium(userId: string): Promise<Language | null> {
  const user = db.users.find((u) => u.id === userId);
  const batch = user && db.batches.find((b) => b.id === user.batchIds[0]);
  return batch?.medium ?? null;
}

/**
 * Practice questions for a topic, in one language. Pass the student's
 * `userId` and the language defaults to their batch medium (not the UI
 * language); pass `language` to override. With neither, returns all.
 */
export async function getTopicQuestions(
  topicId: string,
  options: { language?: Language; userId?: string } = {},
): Promise<Question[]> {
  const language =
    options.language ?? (options.userId ? await getUserMedium(options.userId) : null);
  return copy(
    db.questions.filter((q) => q.topicId === topicId && (!language || q.language === language)),
  );
}

/**
 * Every language version of a question (itself plus anything sharing its
 * pairId). For later use, e.g. a teacher copying an exam to a batch of
 * the other medium.
 */
export async function getQuestionVersions(questionId: string): Promise<Question[]> {
  const question = db.questions.find((q) => q.id === questionId);
  if (!question) return [];
  if (!question.pairId) return copy([question]);
  return copy(db.questions.filter((q) => q.pairId === question.pairId));
}

// ---------------------------------------------------------------- attempts & answers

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

// ---------------------------------------------------------------- derived views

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
      };
    })
    .sort((a, b) => b.attempt.score - a.attempt.score || (a.user.roll ?? "").localeCompare(b.user.roll ?? ""));

  rows.forEach((row, i) => {
    row.rank = i > 0 && row.attempt.score === rows[i - 1].attempt.score ? rows[i - 1].rank : i + 1;
  });
  return copy(rows);
}

/**
 * Accuracy per topic across all of a user's submitted attempts, weakest
 * first. Topics below `threshold` (default 60%) count as weak.
 */
export async function getTopicStats(userId: string): Promise<TopicStat[]> {
  const attemptIds = new Set(
    db.attempts.filter((a) => a.userId === userId && a.submittedAt).map((a) => a.id),
  );
  const byTopic = new Map<string, { correct: number; total: number }>();
  for (const answer of db.answers) {
    if (!attemptIds.has(answer.attemptId)) continue;
    const topicId = db.questions.find((q) => q.id === answer.questionId)!.topicId;
    const stat = byTopic.get(topicId) ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (answer.isCorrect) stat.correct += 1;
    byTopic.set(topicId, stat);
  }
  return copy(
    [...byTopic.entries()]
      .map(([topicId, s]) => ({
        topic: db.topics.find((t) => t.id === topicId)!,
        ...s,
        accuracy: s.correct / s.total,
      }))
      .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total),
  );
}

export async function getWeakTopics(userId: string, threshold = 0.6): Promise<TopicStat[]> {
  return (await getTopicStats(userId)).filter((s) => s.accuracy < threshold);
}
