"use server";

import {
  createAnnouncement,
  createLiveClass,
  createRecording,
  createExam,
  createQuestion,
  getTeacherBatches,
  importQuestions as importMany,
  updateQuestion,
  type ClassError,
  type ClassInput,
  type ExamError,
  type RecordingError,
  type RecordingInput,
  type ExamInput,
  type QuestionError,
  type QuestionInput,
} from "@/lib/api";
import { requireActionUser } from "@/lib/auth";
import { afterWrite } from "./after-write";

function clean(input: QuestionInput): QuestionInput {
  return {
    language: input?.language === "en" ? "en" : input?.language === "bn" ? "bn" : ("" as "bn"),
    topicId: String(input?.topicId ?? ""),
    stem: String(input?.stem ?? ""),
    options: Array.isArray(input?.options) ? input.options.slice(0, 4).map((o) => String(o ?? "")) : [],
    correctOptionId: String(input?.correctOptionId ?? ""),
    explanation: String(input?.explanation ?? ""),
    difficulty: (["easy", "medium", "hard"] as const).includes(input?.difficulty) ? input.difficulty : "medium",
    marks: Number(input?.marks),
    pairWithId: input?.pairWithId ? String(input.pairWithId) : undefined,
  };
}

/** Add (id = null) or update a question. Returns the id, or the fields to fix. */
export async function saveQuestion(
  id: string | null,
  input: QuestionInput,
): Promise<{ ok: true; id: string } | { ok: false; errors: QuestionError[] }> {
  await requireActionUser("teacher");
  const data = clean(input);
  const result = id ? await updateQuestion(String(id), data) : await createQuestion(data);
  if (result.question) afterWrite();
  return result.question ? { ok: true, id: result.question.id } : { ok: false, errors: result.errors };
}

/** Add the valid rows of a CSV import (checked again here). */
export async function importQuestionRows(rows: QuestionInput[]): Promise<{ added: number; skipped: number }> {
  await requireActionUser("teacher");
  const result = await importMany((Array.isArray(rows) ? rows : []).map(clean));
  afterWrite();
  return result;
}

/** Publish an exam from the builder. Returns its id, or what to fix. */
export async function publishExam(input: ExamInput): Promise<{ ok: true; id: string } | { ok: false; errors: ExamError[] }> {
  const user = await requireActionUser("teacher");
  const data: ExamInput = {
    titleBn: String(input?.titleBn ?? ""),
    titleEn: String(input?.titleEn ?? ""),
    batchId: String(input?.batchId ?? ""),
    subjectId: String(input?.subjectId ?? ""),
    startsAtLocal: String(input?.startsAtLocal ?? ""),
    durationMinutes: Number(input?.durationMinutes),
    negativeMark: Number(input?.negativeMark),
    shuffle: Boolean(input?.shuffle),
    questionIds: Array.isArray(input?.questionIds) ? input.questionIds.map(String).slice(0, 200) : [],
  };
  // A teacher can only publish for their own batches.
  if (!(await getTeacherBatches(user.id)).some((b) => b.id === data.batchId)) return { ok: false, errors: ["batch"] };
  const result = await createExam(data, user.id);
  if (!result.exam) return { ok: false, errors: result.errors };
  afterWrite();
  return { ok: true, id: result.exam.id };
}

/** Send a message to one of the teacher's batches. */
export async function postAnnouncement(batchId: string, message: string): Promise<{ ok: boolean; error?: "batch" | "message" }> {
  const user = await requireActionUser("teacher");
  if (!(await getTeacherBatches(user.id)).some((b) => b.id === batchId)) return { ok: false, error: "batch" };
  const saved = await createAnnouncement(user.id, String(batchId), String(message ?? ""));
  if (!saved) return { ok: false, error: "message" };
  afterWrite();
  return { ok: true };
}

/** Schedule a live class for one of the teacher's batches. */
export async function scheduleClass(input: ClassInput): Promise<{ ok: boolean; errors: ClassError[] }> {
  const user = await requireActionUser("teacher");
  if (!(await getTeacherBatches(user.id)).some((b) => b.id === input?.batchId)) return { ok: false, errors: ["batch"] };
  const result = await createLiveClass(user.id, {
    batchId: String(input.batchId),
    topicId: String(input?.topicId ?? ""),
    startsAtLocal: String(input?.startsAtLocal ?? ""),
    durationMinutes: Number(input?.durationMinutes),
    joinUrl: String(input?.joinUrl ?? ""),
  });
  if (result.liveClass) afterWrite();
  return { ok: Boolean(result.liveClass), errors: result.errors };
}

/** Add a recording with topic chapters for one of the teacher's batches. */
export async function saveRecording(input: RecordingInput): Promise<{ ok: boolean; errors: RecordingError[] }> {
  const user = await requireActionUser("teacher");
  if (!(await getTeacherBatches(user.id)).some((b) => b.id === input?.batchId)) return { ok: false, errors: ["batch"] };
  const result = await createRecording(user.id, {
    batchId: String(input.batchId),
    title: String(input?.title ?? ""),
    videoUrl: String(input?.videoUrl ?? ""),
    recordedOn: String(input?.recordedOn ?? ""),
    durationMinutes: Number(input?.durationMinutes),
    chapters: Array.isArray(input?.chapters)
      ? input.chapters.slice(0, 30).map((c) => ({ topicId: String(c?.topicId ?? ""), start: String(c?.start ?? "") }))
      : [],
  });
  if (result.recording) afterWrite();
  return { ok: Boolean(result.recording), errors: result.errors };
}
