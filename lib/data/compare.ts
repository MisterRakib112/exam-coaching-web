import "server-only";

import type { LocalizedText, User } from "@/types";
import { batchIdOf, copy, db, percent, questionById, topicPathOf } from "./shared";

export interface CompareRow {
  id: string;
  name: LocalizedText;
  /** 0–100, or null when there is nothing to compare (exam not taken). */
  me: number | null;
  friend: number | null;
  batch: number | null;
}

export interface Comparison {
  friend: User | null;
  /** Average exam percentage per subject. */
  subjects: CompareRow[];
  /** Share of exam answers right per topic (exams only, so everyone saw the same questions). */
  topics: (CompareRow & { subjectName: LocalizedText })[];
}

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);

/** The student (yellow) against their friend (green) and the batch average. */
export async function getComparison(userId: string): Promise<Comparison> {
  const batchId = batchIdOf(userId);
  const friendId = db.friendOf[userId];
  const batch = db.batches.find((b) => b.id === batchId);
  if (!batch) return { friend: null, subjects: [], topics: [] };

  const batchExams = db.exams.filter((e) => e.batchId === batch.id);
  const submitted = db.attempts.filter((a) => a.submittedAt && batchExams.some((e) => e.id === a.examId));
  const pct = (a: (typeof submitted)[number]) =>
    Math.max(0, percent(a.score, batchExams.find((e) => e.id === a.examId)!.totalMarks));

  const subjects = batch.subjectIds.map((subjectId) => {
    const examIds = new Set(batchExams.filter((e) => e.subjectId === subjectId).map((e) => e.id));
    const inSubject = submitted.filter((a) => examIds.has(a.examId));
    return {
      id: subjectId,
      name: copy(db.subjects.find((s) => s.id === subjectId)!.name),
      me: mean(inSubject.filter((a) => a.userId === userId).map(pct)),
      friend: friendId ? mean(inSubject.filter((a) => a.userId === friendId).map(pct)) : null,
      batch: mean(inSubject.map(pct)),
    };
  });

  // Topic accuracy from exam answers.
  const attemptOwner = new Map(submitted.map((a) => [a.id, a.userId]));
  const tally = new Map<string, Record<"me" | "friend" | "batch", { correct: number; total: number }>>();
  for (const answer of db.answers) {
    const owner = attemptOwner.get(answer.attemptId);
    if (!owner) continue;
    const topicId = questionById(answer.questionId)?.topicId;
    if (!topicId) continue;
    const t = tally.get(topicId) ?? {
      me: { correct: 0, total: 0 },
      friend: { correct: 0, total: 0 },
      batch: { correct: 0, total: 0 },
    };
    const add = (k: "me" | "friend" | "batch") => {
      t[k].total += 1;
      if (answer.isCorrect) t[k].correct += 1;
    };
    add("batch");
    if (owner === userId) add("me");
    if (owner === friendId) add("friend");
    tally.set(topicId, t);
  }
  const share = (x: { correct: number; total: number }) => (x.total ? percent(x.correct, x.total) : null);

  const topics = [...tally.entries()]
    .map(([topicId, t]) => {
      const path = topicPathOf(topicId)!;
      return {
        sortKey: `${path.subject.id}:${String(path.chapter.order).padStart(2, "0")}`,
        row: {
          id: topicId,
          name: copy(path.topic.name),
          subjectName: copy(path.subject.name),
          me: share(t.me),
          friend: friendId ? share(t.friend) : null,
          batch: share(t.batch),
        },
      };
    })
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((entry) => entry.row);

  const friend = friendId ? db.users.find((u) => u.id === friendId) : undefined;
  return { friend: friend ? copy(friend) : null, subjects, topics };
}
