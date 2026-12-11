"use server";

import {
  addChapter,
  addSubject,
  addTopic,
  createBatch,
  createPerson,
  moveSyllabusItem,
  renameSyllabusItem,
  setBatchMembers,
  updatePerson,
  type BatchError,
  type BatchInput,
  type PersonError,
  type PersonInput,
} from "@/lib/api";
import { requireActionUser } from "@/lib/auth";
import { normalisePhone, toAsciiDigits } from "@/lib/phone";
import type { Level } from "@/types";
import { afterWrite } from "./after-write";

/** Add (id = null) or edit a student or teacher. */
export async function savePerson(
  id: string | null,
  input: PersonInput,
): Promise<{ ok: true; id: string } | { ok: false; errors: PersonError[] }> {
  await requireActionUser("admin");
  const data: PersonInput = {
    role: input?.role === "teacher" ? "teacher" : input?.role === "student" ? "student" : ("" as "student"),
    nameBn: String(input?.nameBn ?? ""),
    nameEn: String(input?.nameEn ?? ""),
    phone: normalisePhone(String(input?.phone ?? "")),
    roll: toAsciiDigits(String(input?.roll ?? "")).trim(),
    batchIds: Array.isArray(input?.batchIds) ? input.batchIds.map(String).filter(Boolean) : [],
  };
  const result = id ? await updatePerson(String(id), data) : await createPerson(data);
  if (!result.user) return { ok: false, errors: result.errors };
  afterWrite();
  return { ok: true, id: result.user.id };
}

export async function saveBatch(input: BatchInput): Promise<{ ok: true; id: string } | { ok: false; errors: BatchError[] }> {
  await requireActionUser("admin");
  const result = await createBatch({
    nameBn: String(input?.nameBn ?? ""),
    nameEn: String(input?.nameEn ?? ""),
    level: input?.level === "HSC" ? "HSC" : input?.level === "SSC" ? "SSC" : ("" as Level),
    medium: input?.medium === "en" ? "en" : input?.medium === "bn" ? "bn" : ("" as "bn"),
    year: Number(input?.year),
    subjectIds: Array.isArray(input?.subjectIds) ? input.subjectIds.map(String) : [],
  });
  if (!result.batch) return { ok: false, errors: result.errors };
  afterWrite();
  return { ok: true, id: result.batch.id };
}

export async function saveBatchMembers(batchId: string, studentIds: string[], teacherIds: string[]): Promise<boolean> {
  await requireActionUser("admin");
  const ok = await setBatchMembers(
    String(batchId),
    Array.isArray(studentIds) ? studentIds.map(String) : [],
    Array.isArray(teacherIds) ? teacherIds.map(String) : [],
  );
  if (ok) afterWrite();
  return ok;
}

export type SyllabusChange =
  | { type: "addSubject"; nameBn: string; nameEn: string; level: Level }
  | { type: "addChapter"; subjectId: string; nameBn: string; nameEn: string }
  | { type: "addTopic"; chapterId: string; nameBn: string; nameEn: string }
  | { type: "rename"; kind: "subject" | "chapter" | "topic"; id: string; nameBn: string; nameEn: string }
  | { type: "move"; kind: "chapter" | "topic"; id: string; direction: "up" | "down" };

/** One change to the subject → chapter → topic tree. */
export async function changeSyllabus(change: SyllabusChange): Promise<boolean> {
  await requireActionUser("admin");
  const s = (v: unknown) => String(v ?? "");
  let ok = false;
  switch (change?.type) {
    case "addSubject":
      ok = Boolean(await addSubject(s(change.nameBn), s(change.nameEn), change.level === "HSC" ? "HSC" : "SSC"));
      break;
    case "addChapter":
      ok = Boolean(await addChapter(s(change.subjectId), s(change.nameBn), s(change.nameEn)));
      break;
    case "addTopic":
      ok = Boolean(await addTopic(s(change.chapterId), s(change.nameBn), s(change.nameEn)));
      break;
    case "rename":
      ok = ["subject", "chapter", "topic"].includes(change.kind)
        ? await renameSyllabusItem(change.kind, s(change.id), s(change.nameBn), s(change.nameEn))
        : false;
      break;
    case "move":
      ok = ["chapter", "topic"].includes(change.kind)
        ? await moveSyllabusItem(change.kind, s(change.id), change.direction === "up" ? "up" : "down")
        : false;
      break;
  }
  if (ok) afterWrite();
  return ok;
}
