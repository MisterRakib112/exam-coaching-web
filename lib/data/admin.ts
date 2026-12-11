import "server-only";

import type { Batch, Chapter, Language, Level, LocalizedText, Role, Subject, Topic, User } from "@/types";
import { BD_MOBILE } from "@/lib/phone";
import { copy, db, newId, percent, statusOf } from "./shared";

// ---------------------------------------------------------------- overview

export interface BatchOverview {
  batch: Batch;
  studentCount: number;
  finishedExams: number;
  /** Share of possible exam seats that were taken (0–100), or null with no finished exams. */
  participation: number | null;
  /** Average percentage per finished exam, oldest first. */
  averages: { examId: string; title: LocalizedText; startsAt: string; average: number; took: number }[];
}

export type RiskReason = "missedTwo" | "falling";

export interface AtRiskStudent {
  user: User;
  batch: Batch;
  reasons: RiskReason[];
  /** The last three percentages, oldest first, when marks are falling. */
  falling?: number[];
}

const studentsOf = (batchId: string) => db.users.filter((u) => u.role === "student" && u.batchIds.includes(batchId));

export async function getAdminOverview(): Promise<{ batches: BatchOverview[]; atRisk: AtRiskStudent[] }> {
  const batches: BatchOverview[] = [];
  const atRisk: AtRiskStudent[] = [];

  for (const batch of db.batches) {
    const students = studentsOf(batch.id);
    const finished = db.exams
      .filter((e) => e.batchId === batch.id && statusOf(e) === "finished")
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    const submittedFor = (examId: string) => db.attempts.filter((a) => a.examId === examId && a.submittedAt);

    const seats = finished.length * students.length;
    const taken = finished.reduce((sum, e) => sum + submittedFor(e.id).length, 0);
    batches.push({
      batch: copy(batch),
      studentCount: students.length,
      finishedExams: finished.length,
      participation: seats ? percent(taken, seats) : null,
      averages: finished
        .map((e) => {
          const subs = submittedFor(e.id);
          return {
            examId: e.id,
            title: copy(e.title),
            startsAt: e.startsAt,
            took: subs.length,
            average: subs.length
              ? subs.reduce((sum, a) => sum + Math.max(0, percent(a.score, e.totalMarks)), 0) / subs.length
              : 0,
          };
        })
        .filter((x) => x.took > 0),
    });

    // At risk: missed two finished exams in a row, or falling across their last three.
    for (const student of students) {
      const reasons: RiskReason[] = [];
      let run = 0;
      for (const exam of finished) {
        const took = db.attempts.some((a) => a.examId === exam.id && a.userId === student.id && a.submittedAt);
        run = took ? 0 : run + 1;
        if (run >= 2 && !reasons.includes("missedTwo")) reasons.push("missedTwo");
      }
      const last3 = finished
        .map((exam) => {
          const a = db.attempts.find((x) => x.examId === exam.id && x.userId === student.id && x.submittedAt);
          return a ? Math.max(0, percent(a.score, exam.totalMarks)) : null;
        })
        .filter((p): p is number => p !== null)
        .slice(-3);
      const falling = last3.length === 3 && last3[0] > last3[1] && last3[1] > last3[2];
      if (falling) reasons.push("falling");
      if (reasons.length) {
        atRisk.push({ user: copy(student), batch: copy(batch), reasons, ...(falling ? { falling: last3 } : {}) });
      }
    }
  }
  return { batches, atRisk };
}

// ---------------------------------------------------------------- people

export interface PersonInput {
  role: Extract<Role, "student" | "teacher">;
  nameBn: string;
  nameEn: string;
  phone: string;
  roll: string;
  batchIds: string[];
}

export type PersonError = "role" | "name" | "phone" | "phoneTaken" | "roll" | "rollTaken" | "batch";


export function validatePerson(input: PersonInput, editingId?: string): PersonError[] {
  const errors: PersonError[] = [];
  if (input.role !== "student" && input.role !== "teacher") errors.push("role");
  if (!input.nameBn?.trim() && !input.nameEn?.trim()) errors.push("name");
  if (!BD_MOBILE.test(input.phone ?? "")) errors.push("phone");
  else if (db.users.some((u) => u.phone === input.phone && u.id !== editingId)) errors.push("phoneTaken");
  if (input.role === "student") {
    if (!/^\d{4,10}$/.test(input.roll ?? "")) errors.push("roll");
    else if (db.users.some((u) => u.roll === input.roll && u.id !== editingId)) errors.push("rollTaken");
    if (input.batchIds.length !== 1 || !db.batches.some((b) => b.id === input.batchIds[0])) errors.push("batch");
  } else if (input.batchIds.some((id) => !db.batches.some((b) => b.id === id))) {
    errors.push("batch");
  }
  return errors;
}

function personFields(input: PersonInput) {
  return {
    role: input.role,
    phone: input.phone,
    name: { bn: input.nameBn.trim() || input.nameEn.trim(), en: input.nameEn.trim() || input.nameBn.trim() },
    batchIds: [...new Set(input.batchIds)],
    ...(input.role === "student" ? { roll: input.roll } : {}),
  };
}

export async function createPerson(input: PersonInput): Promise<{ user?: User; errors: PersonError[] }> {
  const errors = validatePerson(input);
  if (errors.length) return { errors };
  const user: User = { id: newId(`u-${input.role === "student" ? "s" : "t"}`), ...personFields(input) };
  db.users.push(user);
  return { user: copy(user), errors: [] };
}

export async function updatePerson(id: string, input: PersonInput): Promise<{ user?: User; errors: PersonError[] }> {
  const user = db.users.find((u) => u.id === id && u.role !== "admin");
  if (!user) return { errors: ["role"] };
  const errors = validatePerson(input, id);
  if (errors.length) return { errors };
  const fields = personFields(input);
  if (fields.role !== "student") delete user.roll;
  Object.assign(user, fields);
  return { user: copy(user), errors: [] };
}

// ---------------------------------------------------------------- batches

export interface BatchInput {
  nameBn: string;
  nameEn: string;
  level: Level;
  medium: Language;
  year: number;
  subjectIds: string[];
}

export type BatchError = "name" | "level" | "medium" | "year" | "subjects";

export async function createBatch(input: BatchInput): Promise<{ batch?: Batch; errors: BatchError[] }> {
  const errors: BatchError[] = [];
  if (!input.nameBn?.trim() && !input.nameEn?.trim()) errors.push("name");
  if (input.level !== "SSC" && input.level !== "HSC") errors.push("level");
  if (input.medium !== "bn" && input.medium !== "en") errors.push("medium");
  if (!Number.isInteger(input.year) || input.year < 2020 || input.year > 2040) errors.push("year");
  const subjectIds = [...new Set(input.subjectIds ?? [])];
  if (!subjectIds.length || subjectIds.some((id) => db.subjects.find((s) => s.id === id)?.level !== input.level)) {
    errors.push("subjects");
  }
  if (errors.length) return { errors };
  const batch: Batch = {
    id: newId("b"),
    name: { bn: input.nameBn.trim() || input.nameEn.trim(), en: input.nameEn.trim() || input.nameBn.trim() },
    level: input.level,
    year: input.year,
    medium: input.medium,
    subjectIds,
    teacherIds: [],
  };
  db.batches.push(batch);
  return { batch: copy(batch), errors: [] };
}

/**
 * Set who is in a batch. Students belong to one batch, so enrolling moves
 * them here (out of their old batch); unticking leaves them with none.
 * Teachers can teach many batches.
 */
export async function setBatchMembers(batchId: string, studentIds: string[], teacherIds: string[]): Promise<boolean> {
  const batch = db.batches.find((b) => b.id === batchId);
  if (!batch) return false;
  const students = new Set(studentIds);
  const teachers = new Set(teacherIds);
  for (const user of db.users) {
    if (user.role === "student") {
      if (students.has(user.id)) user.batchIds = [batchId];
      else if (user.batchIds.includes(batchId)) user.batchIds = [];
    } else if (user.role === "teacher") {
      const has = user.batchIds.includes(batchId);
      if (teachers.has(user.id) && !has) user.batchIds.push(batchId);
      if (!teachers.has(user.id) && has) user.batchIds = user.batchIds.filter((id) => id !== batchId);
    }
  }
  batch.teacherIds = db.users.filter((u) => u.role === "teacher" && u.batchIds.includes(batchId)).map((u) => u.id);
  return true;
}

export async function getBatchMembers(batchId: string): Promise<{ batch: Batch; students: User[]; teachers: User[] } | null> {
  const batch = db.batches.find((b) => b.id === batchId);
  if (!batch) return null;
  return {
    batch: copy(batch),
    students: copy(studentsOf(batchId)),
    teachers: copy(db.users.filter((u) => u.role === "teacher" && u.batchIds.includes(batchId))),
  };
}


// ---------------------------------------------------------------- syllabus

const nameOf = (bn: string, en: string): LocalizedText | null => {
  const b = bn?.trim();
  const e = en?.trim();
  return b || e ? { bn: b || e, en: e || b } : null;
};

export async function addSubject(nameBn: string, nameEn: string, level: Level): Promise<Subject | null> {
  const name = nameOf(nameBn, nameEn);
  if (!name || (level !== "SSC" && level !== "HSC")) return null;
  const subject: Subject = { id: newId("sub"), name, level };
  db.subjects.push(subject);
  return copy(subject);
}

export async function addChapter(subjectId: string, nameBn: string, nameEn: string): Promise<Chapter | null> {
  const name = nameOf(nameBn, nameEn);
  if (!name || !db.subjects.some((s) => s.id === subjectId)) return null;
  const orders = db.chapters.filter((c) => c.subjectId === subjectId).map((c) => c.order);
  const chapter: Chapter = { id: newId("ch"), subjectId, order: (orders.length ? Math.max(...orders) : 0) + 1, name };
  db.chapters.push(chapter);
  return copy(chapter);
}

export async function addTopic(chapterId: string, nameBn: string, nameEn: string): Promise<Topic | null> {
  const name = nameOf(nameBn, nameEn);
  if (!name || !db.chapters.some((c) => c.id === chapterId)) return null;
  const topic: Topic = { id: newId("t"), chapterId, name };
  db.topics.push(topic);
  return copy(topic);
}

export async function renameSyllabusItem(kind: "subject" | "chapter" | "topic", id: string, nameBn: string, nameEn: string): Promise<boolean> {
  const name = nameOf(nameBn, nameEn);
  const list = kind === "subject" ? db.subjects : kind === "chapter" ? db.chapters : db.topics;
  const item = list.find((x) => x.id === id);
  if (!name || !item) return false;
  item.name = name;
  return true;
}

/** Move a chapter (swaps book order) or topic (swaps list position) up or down among its siblings. */
export async function moveSyllabusItem(kind: "chapter" | "topic", id: string, direction: "up" | "down"): Promise<boolean> {
  if (kind === "chapter") {
    const chapter = db.chapters.find((c) => c.id === id);
    if (!chapter) return false;
    const siblings = db.chapters.filter((c) => c.subjectId === chapter.subjectId).sort((a, b) => a.order - b.order);
    const i = siblings.indexOf(chapter);
    const other = siblings[direction === "up" ? i - 1 : i + 1];
    if (!other) return false;
    [chapter.order, other.order] = [other.order, chapter.order];
    return true;
  }
  const topic = db.topics.find((t) => t.id === id);
  if (!topic) return false;
  const siblings = db.topics.filter((t) => t.chapterId === topic.chapterId);
  const i = siblings.indexOf(topic);
  const other = siblings[direction === "up" ? i - 1 : i + 1];
  if (!other) return false;
  const a = db.topics.indexOf(topic);
  const b = db.topics.indexOf(other);
  [db.topics[a], db.topics[b]] = [db.topics[b], db.topics[a]];
  return true;
}
