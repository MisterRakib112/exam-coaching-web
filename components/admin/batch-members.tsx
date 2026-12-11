"use client";

import { Search } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, TextInput } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatDigits, formatNumber } from "@/i18n/format";
import { saveBatchMembers } from "@/lib/actions/admin";

export interface MemberOption {
  id: string;
  name: string;
  searchText: string;
  roll?: string;
  /** Name of the batch they are in now, if it is another batch. */
  otherBatch?: string;
  /** In no batch at all (students only). */
  noBatch?: boolean;
}

/** Tick students to enrol and teachers to assign, then save both at once. */
export function BatchMembers({
  lang,
  batchId,
  students,
  teachers,
  initialStudents,
  initialTeachers,
  labels,
}: {
  lang: Locale;
  batchId: string;
  students: MemberOption[];
  teachers: MemberOption[];
  initialStudents: string[];
  initialTeachers: string[];
  labels: Dictionary["batchAdmin"] & { saveMembers: string };
}) {
  const toast = useToast();
  const [studentIds, setStudentIds] = useState(initialStudents);
  const [teacherIds, setTeacherIds] = useState(initialTeachers);
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = students.filter((s) => words.every((w) => `${s.searchText} ${s.roll ?? ""}`.toLowerCase().includes(w)));
  const toggle = (list: string[], id: string, on: boolean) => (on ? [...list, id] : list.filter((x) => x !== id));

  function save() {
    startTransition(async () => {
      if (await saveBatchMembers(batchId, studentIds, teacherIds)) toast(labels.saved);
    });
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-lg font-semibold">{labels.teachers}</legend>
        <ul className="mt-1 border-t border-rule">
          {teachers.map((t) => (
            <li key={t.id} className="border-b border-rule px-1">
              <Checkbox label={t.name} checked={teacherIds.includes(t.id)} onChange={(e) => setTeacherIds(toggle(teacherIds, t.id, e.target.checked))} />
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="text-lg font-semibold">{labels.students}</legend>
        <p className="text-sm">{labels.studentsHint}</p>
        <div className="relative mt-2">
          <TextInput id="member-search" type="search" label={labels.search} hideLabel placeholder={labels.search} value={query} onChange={(e) => setQuery(e.target.value)} className="[&_input]:pl-10" />
          <Search aria-hidden className="pointer-events-none absolute top-3.5 left-3 size-5 text-ink/60" />
        </div>
        <p role="status" className="mt-2 text-sm font-semibold tabular-nums">
          {fill(studentIds.length === 1 ? labels.selectedOne : labels.selected, { n: formatNumber(studentIds.length, lang) })}
        </p>
        <ul className="mt-1 max-h-[28rem] overflow-y-auto border-y border-rule">
          {shown.map((s) => (
            <li key={s.id} className="border-b border-rule px-1 last:border-b-0">
              <Checkbox
                checked={studentIds.includes(s.id)}
                onChange={(e) => setStudentIds(toggle(studentIds, s.id, e.target.checked))}
                label={
                  <span>
                    <span className="mr-2 tabular-nums">{s.roll ? formatDigits(s.roll, lang) : "—"}</span>{" "}
                    {s.name}
                    {(s.otherBatch || s.noBatch) && (
                      <span className="block text-xs">
                        {s.otherBatch ? fill(labels.inOther, { batch: s.otherBatch }) : labels.noBatch}
                      </span>
                    )}
                  </span>
                }
              />
            </li>
          ))}
        </ul>
      </fieldset>

      <Button variant="primary" size="lg" full disabled={pending} onClick={save}>
        {pending ? labels.saving : labels.saveMembers}
      </Button>
    </div>
  );
}
