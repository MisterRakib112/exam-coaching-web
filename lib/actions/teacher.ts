"use server";

import {
  createQuestion,
  importQuestions as importMany,
  updateQuestion,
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
