export type Language = "bn" | "en";

/**
 * App labels and syllabus names (subject, chapter, topic), which always
 * exist in both languages. Question content does NOT use this.
 */
export type LocalizedText = Record<Language, string>;

/** ISO 8601 date-time string, e.g. "2026-12-11T10:00:00+06:00". */
export type ISODateTime = string;

// ---------------------------------------------------------------- people

export type Role = "student" | "teacher" | "admin";

export interface User {
  id: string;
  role: Role;
  /** Login ID. Bangladeshi mobile number, 11 ASCII digits: "01XXXXXXXXX". */
  phone: string;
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
  /** Language the batch is taught and examined in. Every exam paper for it is in this medium. */
  medium: Language;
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
  /** Unique within the question, and the same across a bn/en pair. */
  id: string;
  /** May contain inline KaTeX between `$…$`. */
  text: string;
}

/**
 * A question is written in ONE language. A Bangla and an English version
 * of the same question share a `pairId` (and topic, options order,
 * correct option and marks).
 */
export interface Question {
  id: string;
  language: Language;
  /**
   * Shared by the bn and en versions of the same question; absent if
   * there is only one. Not used to swap languages in an exam — it is for
   * tools like copying an exam to a batch of the other medium.
   */
  pairId?: string;
  topicId: string;
  /** May contain inline KaTeX between `$…$`. */
  stem: string;
  options: QuestionOption[];
  correctOptionId: string;
  /** May contain inline KaTeX between `$…$`. */
  explanation: string;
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
  /** All in the batch's medium. The paper's language never follows the UI language. */
  questionIds: string[];
  durationMinutes: number;
  totalMarks: number;
  /** Marks deducted per wrong answer (0 = none). */
  negativeMark: number;
  startsAt: ISODateTime;
  endsAt: ISODateTime;
  /** Show questions in a different order to each student. */
  shuffle?: boolean;
  /** Who made it (teacher id). Missing for seeded exams. */
  createdBy?: string;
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

// ---------------------------------------------------------------- practice, review, streak

export type PracticeMode = "practice" | "review";

/** One answer given outside an exam (practice, daily review, mistake retry). */
export interface PracticeAnswer {
  id: string;
  userId: string;
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  answeredAt: ISODateTime;
  mode: PracticeMode;
}

export interface UserSettings {
  /** Other students see "Hidden name" instead of this student's name on leaderboards. */
  hideName: boolean;
}

// ---------------------------------------------------------------- notifications, classes, messages

export type NotificationKind = "examReminder" | "resultOut" | "liveClass" | "streak" | "announcement";

export interface AppNotification {
  id: string;
  userId: string;
  kind: NotificationKind;
  createdAt: ISODateTime;
  read: boolean;
  /** Where opening it goes, without the /bn or /en prefix: "/student/exams/e-chem-01". */
  href: string;
  examId?: string;
  classId?: string;
  announcementId?: string;
}

export interface LiveClass {
  id: string;
  batchId: string;
  teacherId: string;
  topicId: string;
  startsAt: ISODateTime;
  durationMinutes: number;
  /** MOCK join link (meeting app). */
  joinUrl: string;
}

export interface RecordingChapter {
  topicId: string;
  /** Seconds from the start of the video. */
  startSec: number;
}

export interface Recording {
  id: string;
  batchId: string;
  teacherId: string;
  title: LocalizedText;
  recordedAt: ISODateTime;
  durationSec: number;
  /** Video link. Empty = show the placeholder player. */
  videoUrl: string;
  chapters: RecordingChapter[];
}

/** A message from a teacher to a batch. Written in one language, like questions. */
export interface Announcement {
  id: string;
  batchId: string;
  teacherId: string;
  message: string;
  createdAt: ISODateTime;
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
  /** The student hides their name from other students (never true for your own row). */
  nameHidden: boolean;
}

export interface TopicStat {
  topic: Topic;
  correct: number;
  total: number;
  /** 0–1. */
  accuracy: number;
}

/** Where a student is with one exam. */
export type AttemptState = "notStarted" | "inProgress" | "submitted";

export interface StudentExamItem {
  exam: ExamWithStatus;
  subject: Subject;
  attemptState: AttemptState;
  attempt?: Attempt;
}

/** Everything the result screen shows for one submitted attempt. */
export interface ExamResult {
  exam: ExamWithStatus;
  subject: Subject;
  attempt: Attempt;
  /** Exam order. */
  questions: Question[];
  answers: Answer[];
  correct: number;
  wrong: number;
  skipped: number;
  timeTakenSec: number;
  rank: number;
  /** How many submitted attempts were ranked. */
  rankedCount: number;
  /** Weakest first. */
  topics: TopicStat[];
  /** The weakest topic, or null when every answer was right. */
  weakestTopic: TopicStat | null;
}

export interface LatestResult {
  exam: ExamWithStatus;
  subject: Subject;
  attempt: Attempt;
  rank: number;
  rankedCount: number;
}

export interface Streak {
  /** Days in a row the daily review was finished. */
  days: number;
  doneToday: boolean;
}
