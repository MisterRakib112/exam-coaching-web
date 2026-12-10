import "server-only";

import type { Batch, Chapter, Subject, Topic } from "@/types";
import { copy, db, topicPathOf } from "./shared";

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

export async function getSubject(id: string): Promise<Subject | null> {
  const subject = db.subjects.find((s) => s.id === id);
  return subject ? copy(subject) : null;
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

/** Topic with its chapter and subject, for headings and breadcrumbs. */
export async function getTopicPath(topicId: string): Promise<{ topic: Topic; chapter: Chapter; subject: Subject } | null> {
  const path = topicPathOf(topicId);
  return path ? copy(path) : null;
}

export interface SyllabusTree {
  subject: Subject;
  chapters: { chapter: Chapter; topics: Topic[] }[];
}

/** Subjects → chapters (in book order) → topics, for pickers and the admin tree. */
export async function getSyllabusTree(filter: { batchId?: string } = {}): Promise<SyllabusTree[]> {
  const subjects = await getSubjects(filter);
  return subjects.map((subject) => ({
    subject,
    chapters: db.chapters
      .filter((c) => c.subjectId === subject.id)
      .sort((a, b) => a.order - b.order)
      .map((chapter) => ({
        chapter: copy(chapter),
        topics: copy(db.topics.filter((t) => t.chapterId === chapter.id)),
      })),
  }));
}
