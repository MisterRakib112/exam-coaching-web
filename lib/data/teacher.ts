import "server-only";

import type {
  Announcement,
  Batch,
  Difficulty,
  Exam,
  ExamWithStatus,
  Language,
  LiveClass,
  Question,
  Recording,
  Subject,
  TopicStat,
  User,
} from "@/types";
import { topicStatsFor } from "./exams";
import { copy, db, newId, nowIso, percent, questionById, topicPathOf, withStatus } from "./shared";

// ---------------------------------------------------------------- batches & exam stats

/** Batches a teacher teaches (admins and unknown users get all). */
export async function getTeacherBatches(teacherId: string): Promise<(Batch & { studentCount: number })[]> {
  const teacher = db.users.find((u) => u.id === teacherId);
  const batches = teacher?.role === "teacher" ? db.batches.filter((b) => teacher.batchIds.includes(b.id)) : db.batches;
  return batches.map((b) => ({
    ...copy(b),
    studentCount: db.users.filter((u) => u.role === "student" && u.batchIds.includes(b.id)).length,
  }));
}

export interface TeacherExamStats {
  exam: ExamWithStatus;
  subject: Subject;
  batch: Batch;
  studentCount: number;
  started: number;
  submitted: number;
  /** Average percentage of submitted attempts, or null if none. */
  average: number | null;
}

function statsFor(exam: Exam): TeacherExamStats {
  const attempts = db.attempts.filter((a) => a.examId === exam.id);
  const submitted = attempts.filter((a) => a.submittedAt);
  return {
    exam: withStatus(exam),
    subject: copy(db.subjects.find((s) => s.id === exam.subjectId)!),
    batch: copy(db.batches.find((b) => b.id === exam.batchId)!),
    studentCount: db.users.filter((u) => u.role === "student" && u.batchIds.includes(exam.batchId)).length,
    started: attempts.length,
    submitted: submitted.length,
    average: submitted.length
      ? submitted.reduce((sum, a) => sum + Math.max(0, percent(a.score, exam.totalMarks)), 0) / submitted.length
      : null,
  };
}

/** Exams of the teacher's batches with started/submitted counts, soonest first. */
export async function getTeacherExams(teacherId: string): Promise<TeacherExamStats[]> {
  const batchIds = new Set((await getTeacherBatches(teacherId)).map((b) => b.id));
  return db.exams
    .filter((e) => batchIds.has(e.batchId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map(statsFor);
}

export interface QuestionAnalysis {
  question: Question;
  answered: number;
  /** 0–100 of submitted attempts. */
  correctPct: number;
  /** option id → how many picked it */
  optionCounts: Record<string, number>;
  skipped: number;
  /** The wrong option picked most, if any wrong answers. */
  mostWrong: { optionId: string; count: number } | null;
}

export interface ExamAnalysis extends TeacherExamStats {
  questions: QuestionAnalysis[];
  /** The batch's topics in this exam, weakest first. */
  topics: TopicStat[];
  /** Every student in the batch with their score, lowest first; no attempt = missed. */
  students: { user: User; score: number | null; percent: number | null; state: "submitted" | "inProgress" | "notStarted" }[];
}

export async function getExamAnalysis(examId: string, teacherId: string): Promise<ExamAnalysis | null> {
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam) return null;
  const allowed = (await getTeacherBatches(teacherId)).some((b) => b.id === exam.batchId);
  if (!allowed) return null;

  const submittedIds = new Set(db.attempts.filter((a) => a.examId === examId && a.submittedAt).map((a) => a.id));
  const answers = db.answers.filter((a) => submittedIds.has(a.attemptId));

  const questions = exam.questionIds
    .map((id) => questionById(id))
    .filter((q): q is Question => Boolean(q))
    .map((question) => {
      const forQ = answers.filter((a) => a.questionId === question.id);
      const optionCounts: Record<string, number> = Object.fromEntries(question.options.map((o) => [o.id, 0]));
      for (const a of forQ) if (a.selectedOptionId) optionCounts[a.selectedOptionId] = (optionCounts[a.selectedOptionId] ?? 0) + 1;
      const wrong = Object.entries(optionCounts)
        .filter(([id, n]) => id !== question.correctOptionId && n > 0)
        .sort((x, y) => y[1] - x[1])[0];
      return {
        question: copy(question),
        answered: forQ.length,
        correctPct: percent(forQ.filter((a) => a.isCorrect).length, forQ.length),
        optionCounts,
        skipped: forQ.filter((a) => a.selectedOptionId === null).length,
        mostWrong: wrong ? { optionId: wrong[0], count: wrong[1] } : null,
      };
    });

  const students = db.users
    .filter((u) => u.role === "student" && u.batchIds.includes(exam.batchId))
    .map((user) => {
      const attempt = db.attempts.find((a) => a.examId === examId && a.userId === user.id);
      const state = !attempt ? ("notStarted" as const) : attempt.submittedAt ? ("submitted" as const) : ("inProgress" as const);
      return {
        user: copy(user),
        score: state === "submitted" ? attempt!.score : null,
        percent: state === "submitted" ? Math.max(0, percent(attempt!.score, exam.totalMarks)) : null,
        state,
      };
    })
    .sort((a, b) => (a.score ?? -Infinity) - (b.score ?? -Infinity) || (a.user.roll ?? "").localeCompare(b.user.roll ?? ""));

  return { ...statsFor(exam), questions, topics: topicStatsFor(answers), students };
}

// ---------------------------------------------------------------- question bank

export interface QuestionInput {
  language: Language;
  topicId: string;
  stem: string;
  options: string[];
  correctOptionId: string;
  explanation: string;
  difficulty: Difficulty;
  marks: number;
  /** Link to the other-language version of the same question (its id), or "" for none. */
  pairWithId?: string;
}

export type QuestionError = "topic" | "stem" | "options" | "correct" | "explanation" | "marks" | "pair" | "language";

const OPTION_IDS = ["a", "b", "c", "d"];

/** What is wrong with a question, as error keys (empty when it can be saved). */
export function validateQuestion(input: QuestionInput, editingId?: string): QuestionError[] {
  const errors: QuestionError[] = [];
  if (input.language !== "bn" && input.language !== "en") errors.push("language");
  if (!db.topics.some((t) => t.id === input.topicId)) errors.push("topic");
  if (!input.stem?.trim()) errors.push("stem");
  if (!Array.isArray(input.options) || input.options.length !== 4 || input.options.some((o) => !o?.trim())) errors.push("options");
  if (!OPTION_IDS.includes(input.correctOptionId)) errors.push("correct");
  if (!input.explanation?.trim()) errors.push("explanation");
  if (!Number.isFinite(input.marks) || input.marks <= 0 || input.marks > 10) errors.push("marks");
  if (input.pairWithId) {
    const other = questionById(input.pairWithId);
    // The other question must not already have a partner in this medium.
    const taken =
      other?.pairId &&
      db.questions.some((q) => q.pairId === other.pairId && q.id !== other.id && q.id !== editingId && q.language === input.language);
    if (!other || other.id === editingId || other.language === input.language || other.topicId !== input.topicId || taken) {
      errors.push("pair");
    }
  }
  return errors;
}

function applyPair(question: Question, pairWithId: string | undefined) {
  if (!pairWithId) {
    delete question.pairId;
    return;
  }
  const other = questionById(pairWithId)!;
  const pairId = other.pairId ?? `pair-${other.id}`;
  other.pairId = pairId;
  question.pairId = pairId;
}

export async function createQuestion(input: QuestionInput): Promise<{ question?: Question; errors: QuestionError[] }> {
  const errors = validateQuestion(input);
  if (errors.length) return { errors };
  const question: Question = {
    id: newId(`q-${input.language}`),
    language: input.language,
    topicId: input.topicId,
    stem: input.stem.trim(),
    options: input.options.map((text, i) => ({ id: OPTION_IDS[i], text: text.trim() })),
    correctOptionId: input.correctOptionId,
    explanation: input.explanation.trim(),
    difficulty: input.difficulty,
    marks: input.marks,
  };
  applyPair(question, input.pairWithId);
  db.questions.unshift(question);
  return { question: copy(question), errors: [] };
}

export async function updateQuestion(id: string, input: QuestionInput): Promise<{ question?: Question; errors: QuestionError[] }> {
  const question = questionById(id);
  if (!question) return { errors: ["stem"] };
  const errors = validateQuestion(input, id);
  if (errors.length) return { errors };
  Object.assign(question, {
    language: input.language,
    topicId: input.topicId,
    stem: input.stem.trim(),
    options: input.options.map((text, i) => ({ id: OPTION_IDS[i], text: text.trim() })),
    correctOptionId: input.correctOptionId,
    explanation: input.explanation.trim(),
    difficulty: input.difficulty,
    marks: input.marks,
  });
  applyPair(question, input.pairWithId);
  return { question: copy(question), errors: [] };
}

/** Questions for the bank, newest first, with their topic path. */
export async function getQuestionBank() {
  return db.questions.map((q) => ({ question: copy(q), path: copy(topicPathOf(q.topicId)!) }));
}

export async function getQuestion(id: string): Promise<Question | null> {
  const q = questionById(id);
  return q ? copy(q) : null;
}

/** Save many questions; each is checked again on the server. Returns how many were added. */
export async function importQuestions(inputs: QuestionInput[]): Promise<{ added: number; skipped: number }> {
  let added = 0;
  for (const input of inputs.slice(0, 500)) {
    const { errors } = await createQuestion({ ...input, pairWithId: undefined });
    if (!errors.length) added += 1;
  }
  return { added, skipped: inputs.length - added };
}

// ---------------------------------------------------------------- exam builder

export interface ExamInput {
  titleBn: string;
  titleEn: string;
  batchId: string;
  subjectId: string;
  /** Dhaka local time "2026-12-20T10:00". */
  startsAtLocal: string;
  durationMinutes: number;
  negativeMark: number;
  shuffle: boolean;
  questionIds: string[];
}

export type ExamError = "title" | "batch" | "subject" | "start" | "duration" | "negative" | "questions" | "medium";

export function validateExam(input: ExamInput): ExamError[] {
  const errors: ExamError[] = [];
  const batch = db.batches.find((b) => b.id === input.batchId);
  if (!input.titleBn?.trim() && !input.titleEn?.trim()) errors.push("title");
  if (!batch) errors.push("batch");
  if (!batch?.subjectIds.includes(input.subjectId)) errors.push("subject");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.startsAtLocal ?? "")) errors.push("start");
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 5 || input.durationMinutes > 240) errors.push("duration");
  if (![0, 0.25, 0.5, 1].includes(input.negativeMark)) errors.push("negative");
  const questions = (input.questionIds ?? []).map((id) => questionById(id));
  if (!questions.length || questions.some((q) => !q)) errors.push("questions");
  // Only questions in the batch's medium and the chosen subject may be used.
  if (
    batch &&
    questions.some(
      (q) => q && (q.language !== batch.medium || topicPathOf(q.topicId)?.subject.id !== input.subjectId),
    )
  ) {
    errors.push("medium");
  }
  return errors;
}

export async function createExam(input: ExamInput, teacherId: string): Promise<{ exam?: Exam; errors: ExamError[] }> {
  const errors = validateExam(input);
  if (errors.length) return { errors };
  const startsAt = new Date(`${input.startsAtLocal}:00+06:00`);
  // The exam window stays open for the duration plus 30 minutes for late starters.
  const endsAt = new Date(startsAt.getTime() + (input.durationMinutes + 30) * 60_000);
  const questions = input.questionIds.map((id) => questionById(id)!);
  const exam: Exam = {
    id: newId("e"),
    title: {
      bn: input.titleBn.trim() || input.titleEn.trim(),
      en: input.titleEn.trim() || input.titleBn.trim(),
    },
    batchId: input.batchId,
    subjectId: input.subjectId,
    questionIds: [...new Set(input.questionIds)],
    durationMinutes: input.durationMinutes,
    totalMarks: questions.reduce((sum, q) => sum + q.marks, 0),
    negativeMark: input.negativeMark,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    shuffle: input.shuffle,
    createdBy: teacherId,
  };
  db.exams.push(exam);
  // Tell the batch.
  for (const student of db.users.filter((u) => u.role === "student" && u.batchIds.includes(exam.batchId))) {
    db.notifications.push({
      id: newId("n"),
      userId: student.id,
      kind: "examReminder",
      examId: exam.id,
      href: `/student/exams/${exam.id}`,
      createdAt: nowIso(),
      read: false,
    });
  }
  return { exam: copy(exam), errors: [] };
}


// ---------------------------------------------------------------- announcements

export async function getAnnouncements(filter: { batchIds?: string[] } = {}): Promise<(Announcement & { teacher: User; batch: Batch })[]> {
  return db.announcements
    .filter((a) => !filter.batchIds || filter.batchIds.includes(a.batchId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((a) => ({
      ...copy(a),
      teacher: copy(db.users.find((u) => u.id === a.teacherId)!),
      batch: copy(db.batches.find((b) => b.id === a.batchId)!),
    }));
}

/** Post a message to a batch; every student in it gets a notification. */
export async function createAnnouncement(teacherId: string, batchId: string, message: string): Promise<Announcement | null> {
  const text = message.trim();
  if (!text || text.length > 1000 || !db.batches.some((b) => b.id === batchId)) return null;
  const announcement: Announcement = { id: newId("an"), batchId, teacherId, message: text, createdAt: nowIso() };
  db.announcements.push(announcement);
  for (const student of db.users.filter((u) => u.role === "student" && u.batchIds.includes(batchId))) {
    db.notifications.push({
      id: newId("n"),
      userId: student.id,
      kind: "announcement",
      announcementId: announcement.id,
      href: "/student/notifications",
      createdAt: nowIso(),
      read: false,
    });
  }
  return copy(announcement);
}

// ---------------------------------------------------------------- classes

export interface ClassInput {
  batchId: string;
  topicId: string;
  /** Dhaka local time "2026-12-20T19:00". */
  startsAtLocal: string;
  durationMinutes: number;
  joinUrl: string;
}

export type ClassError = "batch" | "topic" | "start" | "duration" | "url";

const isHttpUrl = (url: string) => {
  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};

export async function createLiveClass(teacherId: string, input: ClassInput): Promise<{ liveClass?: LiveClass; errors: ClassError[] }> {
  const errors: ClassError[] = [];
  if (!db.batches.some((b) => b.id === input.batchId)) errors.push("batch");
  if (!db.topics.some((t) => t.id === input.topicId)) errors.push("topic");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.startsAtLocal ?? "")) errors.push("start");
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 10 || input.durationMinutes > 240) errors.push("duration");
  if (!isHttpUrl(input.joinUrl ?? "")) errors.push("url");
  if (errors.length) return { errors };
  const liveClass: LiveClass = {
    id: newId("lc"),
    batchId: input.batchId,
    teacherId,
    topicId: input.topicId,
    startsAt: new Date(`${input.startsAtLocal}:00+06:00`).toISOString(),
    durationMinutes: input.durationMinutes,
    joinUrl: input.joinUrl.trim(),
  };
  db.liveClasses.push(liveClass);
  return { liveClass: copy(liveClass), errors: [] };
}

export interface RecordingInput {
  batchId: string;
  title: string;
  videoUrl: string;
  /** Dhaka local date "2026-12-10". */
  recordedOn: string;
  durationMinutes: number;
  chapters: { topicId: string; start: string }[];
}

export type RecordingError = "batch" | "title" | "url" | "date" | "duration" | "chapters";

/** "12:30" or "1:02:03" → seconds, or null. */
export function parseTime(text: string): number | null {
  const parts = text.trim().split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => !Number.isInteger(p) || p < 0)) return null;
  return parts.reduce((total, p) => total * 60 + p, 0);
}

export async function createRecording(teacherId: string, input: RecordingInput): Promise<{ recording?: Recording; errors: RecordingError[] }> {
  const errors: RecordingError[] = [];
  if (!db.batches.some((b) => b.id === input.batchId)) errors.push("batch");
  if (!input.title?.trim()) errors.push("title");
  if (input.videoUrl && !isHttpUrl(input.videoUrl)) errors.push("url");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.recordedOn ?? "")) errors.push("date");
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 1 || input.durationMinutes > 600) errors.push("duration");
  const chapters = (input.chapters ?? [])
    .filter((c) => c.topicId)
    .map((c) => ({ topicId: c.topicId, startSec: parseTime(c.start) }));
  if (
    !chapters.length ||
    chapters.some((c) => c.startSec === null || !db.topics.some((t) => t.id === c.topicId) || c.startSec > input.durationMinutes * 60)
  ) {
    errors.push("chapters");
  }
  if (errors.length) return { errors };
  const recording: Recording = {
    id: newId("rec"),
    batchId: input.batchId,
    teacherId,
    title: { bn: input.title.trim(), en: input.title.trim() },
    recordedAt: new Date(`${input.recordedOn}T19:00:00+06:00`).toISOString(),
    durationSec: input.durationMinutes * 60,
    videoUrl: input.videoUrl?.trim() ?? "",
    chapters: chapters
      .map((c) => ({ topicId: c.topicId, startSec: c.startSec! }))
      .sort((a, b) => a.startSec - b.startSec),
  };
  db.recordings.push(recording);
  return { recording: copy(recording), errors: [] };
}
