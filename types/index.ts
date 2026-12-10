/** Any text shown to users in both languages. */
export type LocalizedText = { bn: string; en: string };

/** ISO 8601 date-time string, e.g. "2026-12-11T10:00:00+06:00". */
export type ISODateTime = string;

// ---------------------------------------------------------------- people

export type Role = "student" | "teacher" | "admin";

export interface User {
  id: string;
  role: Role;
  name: LocalizedText;
  /** Students only. Shown with tabular numbers. */
  roll?: string;
  batchIds: string[];
}

// ---------------------------------------------------------------- syllabus

export type Level = "SSC" | "HSC";

export interface Batch {
  id: string;
  name: LocalizedText;
  level: Level;
  year: number;
  subjectIds: string[];
  teacherIds: string[];
}

export interface Subject {
  id: string;
  name: LocalizedText;
  level: Level;
}

export interface Chapter {
  id: string;
  subjectId: string;
  /** Chapter number in the textbook. */
  order: number;
  name: LocalizedText;
}

export interface Topic {
  id: string;
  chapterId: string;
  name: LocalizedText;
}

// ---------------------------------------------------------------- questions

export type Difficulty = "easy" | "medium" | "hard";

export interface QuestionOption {
  id: string;
  /** May contain inline KaTeX between `$…$`. */
  text: LocalizedText;
}

export interface Question {
  id: string;
  topicId: string;
  /** May contain inline KaTeX between `$…$`. */
  stem: LocalizedText;
  options: QuestionOption[];
  correctOptionId: string;
  /** May contain inline KaTeX between `$…$`. */
  explanation: LocalizedText;
  difficulty: Difficulty;
  marks: number;
}

/** What a student sees while sitting an exam: no answer, no explanation. */
export type ExamQuestion = Omit<Question, "correctOptionId" | "explanation">;

// ---------------------------------------------------------------- exams

export type ExamStatus = "upcoming" | "live" | "finished";

export interface Exam {
  id: string;
  title: LocalizedText;
  batchId: string;
  subjectId: string;
  questionIds: string[];
  durationMinutes: number;
  totalMarks: number;
  /** Marks deducted per wrong answer (0 = none). */
  negativeMark: number;
  startsAt: ISODateTime;
  endsAt: ISODateTime;
}

/** Exam plus its status, worked out from the current time. */
export interface ExamWithStatus extends Exam {
  status: ExamStatus;
}

export interface Attempt {
  id: string;
  examId: string;
  userId: string;
  startedAt: ISODateTime;
  /** Missing while the attempt is still in progress. */
  submittedAt?: ISODateTime;
  score: number;
}

export interface Answer {
  id: string;
  attemptId: string;
  questionId: string;
  /** null = skipped. */
  selectedOptionId: string | null;
  isCorrect: boolean;
  timeSpentSec: number;
}

// ---------------------------------------------------------------- derived views

export interface MeritRow {
  rank: number;
  user: User;
  attempt: Attempt;
  correct: number;
  wrong: number;
  skipped: number;
  isMe: boolean;
  isFriend: boolean;
}

export interface TopicStat {
  topic: Topic;
  correct: number;
  total: number;
  /** 0–1. */
  accuracy: number;
}
