"use client";

import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";
import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RadioGroup, TextInput } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatNumber } from "@/i18n/format";
import { changeSyllabus, type SyllabusChange } from "@/lib/actions/admin";
import type { Level, LocalizedText } from "@/types";

export interface EditorSubject {
  id: string;
  name: LocalizedText;
  level: Level;
  chapters: { id: string; order: number; name: LocalizedText; topics: { id: string; name: LocalizedText }[] }[];
}

type Labels = Dictionary["syllabusAdmin"] & { save: string; cancel: string };

/** Two name boxes (Bangla, English) and a button. Used to add and to rename. */
function NameForm({
  initial,
  submitLabel,
  labels,
  onSave,
  onCancel,
  extra,
}: {
  initial?: LocalizedText;
  submitLabel: string;
  labels: Labels;
  onSave: (nameBn: string, nameEn: string) => Promise<boolean>;
  onCancel?: () => void;
  extra?: ReactNode;
}) {
  const id = useId();
  const [bn, setBn] = useState(initial?.bn ?? "");
  const [en, setEn] = useState(initial?.en ?? "");
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      if (await onSave(bn, en)) {
        if (!initial) {
          setBn("");
          setEn("");
        }
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-2 py-2">
      <div className="grid gap-2 sm:grid-cols-2">
        <TextInput id={`${id}-bn`} lang="bn" label={labels.nameBn} value={bn} onChange={(e) => setBn(e.target.value)} />
        <TextInput id={`${id}-en`} lang="en" label={labels.nameEn} value={en} onChange={(e) => setEn(e.target.value)} />
      </div>
      {extra}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {labels.cancel}
          </Button>
        )}
      </div>
    </form>
  );
}

/** One row: name, then Rename / Up / Down icon buttons (44px each). */
function ItemRow({
  name,
  lang,
  labels,
  onRename,
  onMove,
  first,
  last,
  children,
  prefix,
}: {
  name: LocalizedText;
  lang: Locale;
  labels: Labels;
  onRename: (bn: string, en: string) => Promise<boolean>;
  onMove?: (direction: "up" | "down") => void;
  first?: boolean;
  last?: boolean;
  children?: ReactNode;
  prefix?: string;
}) {
  const [editing, setEditing] = useState(false);
  const shown = name[lang];
  const icon = "flex min-h-11 min-w-11 items-center justify-center text-primary disabled:opacity-30";

  return (
    <>
      <div className="flex items-center gap-1">
        <span className="min-w-0 flex-1 py-2">
          {prefix && <span className="mr-1 tabular-nums">{prefix}</span>}
          {shown}
          {name.bn !== name.en && (
            <span className="block text-xs text-ink/70" lang={lang === "bn" ? "en" : "bn"}>
              {lang === "bn" ? name.en : name.bn}
            </span>
          )}
        </span>
        {children}
        <button type="button" className={icon} aria-label={fill(labels.renameItem, { name: shown })} onClick={() => setEditing((v) => !v)}>
          <Pencil aria-hidden className="size-4" />
        </button>
        {onMove && (
          <>
            <button type="button" className={icon} disabled={first} aria-label={fill(labels.moveUp, { name: shown })} onClick={() => onMove("up")}>
              <ArrowUp aria-hidden className="size-4" />
            </button>
            <button type="button" className={icon} disabled={last} aria-label={fill(labels.moveDown, { name: shown })} onClick={() => onMove("down")}>
              <ArrowDown aria-hidden className="size-4" />
            </button>
          </>
        )}
      </div>
      {editing && (
        <NameForm
          initial={name}
          submitLabel={labels.save}
          labels={labels}
          onCancel={() => setEditing(false)}
          onSave={async (bn, en) => {
            const ok = await onRename(bn, en);
            if (ok) setEditing(false);
            return ok;
          }}
        />
      )}
    </>
  );
}

export function SyllabusEditor({ lang, subjects, labels }: { lang: Locale; subjects: EditorSubject[]; labels: Labels }) {
  const toast = useToast();
  const [, startTransition] = useTransition();
  const [newLevel, setNewLevel] = useState<Level>("SSC");
  const n = (v: number) => formatNumber(v, lang);

  async function run(change: SyllabusChange): Promise<boolean> {
    const ok = await changeSyllabus(change);
    toast(ok ? labels.saved : labels.failed);
    return ok;
  }
  const move = (kind: "chapter" | "topic", id: string) => (direction: "up" | "down") =>
    startTransition(async () => {
      await run({ type: "move", kind, id, direction });
    });

  return (
    <div className="mt-4 space-y-4">
      {subjects.map((subject) => {
        const topicCount = subject.chapters.reduce((sum, c) => sum + c.topics.length, 0);
        return (
          <details key={subject.id} className="group border-y-2 border-ink" open={subjects.length <= 2}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 py-2 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="text-lg font-semibold">{subject.name[lang]}</span>{" "}
                <Badge>{subject.level}</Badge>
                <span className="block text-sm tabular-nums">
                  {fill(labels.counts, { chapters: n(subject.chapters.length), topics: n(topicCount) })}
                </span>
              </span>
            </summary>
            <div className="pb-3">
              <div className="border-b border-rule">
                <ItemRow name={subject.name} lang={lang} labels={labels} onRename={(bn, en) => run({ type: "rename", kind: "subject", id: subject.id, nameBn: bn, nameEn: en })} />
              </div>
              {subject.chapters.length === 0 && <p className="py-2 text-sm">{labels.noChapters}</p>}
              <ol>
                {subject.chapters.map((chapter, ci) => (
                  <li key={chapter.id} className="border-b border-rule pl-2">
                    <ItemRow
                      name={chapter.name}
                      prefix={`${n(chapter.order)}.`}
                      lang={lang}
                      labels={labels}
                      first={ci === 0}
                      last={ci === subject.chapters.length - 1}
                      onMove={move("chapter", chapter.id)}
                      onRename={(bn, en) => run({ type: "rename", kind: "chapter", id: chapter.id, nameBn: bn, nameEn: en })}
                    />
                    <ul className="ml-3 border-l-2 border-rule pl-3 text-sm">
                      {chapter.topics.length === 0 && <li className="py-2">{labels.noTopics}</li>}
                      {chapter.topics.map((topic, ti) => (
                        <li key={topic.id} className="border-b border-rule last:border-b-0">
                          <ItemRow
                            name={topic.name}
                            lang={lang}
                            labels={labels}
                            first={ti === 0}
                            last={ti === chapter.topics.length - 1}
                            onMove={move("topic", topic.id)}
                            onRename={(bn, en) => run({ type: "rename", kind: "topic", id: topic.id, nameBn: bn, nameEn: en })}
                          />
                        </li>
                      ))}
                      <li>
                        <details>
                          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-primary [&::-webkit-details-marker]:hidden">
                            <Plus aria-hidden className="size-4" />
                            {labels.addTopic}
                          </summary>
                          <NameForm submitLabel={labels.add} labels={labels} onSave={(bn, en) => run({ type: "addTopic", chapterId: chapter.id, nameBn: bn, nameEn: en })} />
                        </details>
                      </li>
                    </ul>
                  </li>
                ))}
              </ol>
              <details className="mt-2">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-primary [&::-webkit-details-marker]:hidden">
                  <Plus aria-hidden className="size-4" />
                  {labels.addChapter}
                </summary>
                <NameForm submitLabel={labels.add} labels={labels} onSave={(bn, en) => run({ type: "addChapter", subjectId: subject.id, nameBn: bn, nameEn: en })} />
              </details>
            </div>
          </details>
        );
      })}

      <details className="border-y border-rule">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-1 font-semibold text-primary [&::-webkit-details-marker]:hidden">
          <Plus aria-hidden className="size-5" />
          {labels.addSubject}
        </summary>
        <NameForm
          submitLabel={labels.add}
          labels={labels}
          extra={
            <RadioGroup
              name="new-subject-level"
              legend={labels.level}
              value={newLevel}
              onChange={(v) => setNewLevel(v as Level)}
              options={[
                { value: "SSC", label: "SSC" },
                { value: "HSC", label: "HSC" },
              ]}
            />
          }
          onSave={(bn, en) => run({ type: "addSubject", nameBn: bn, nameEn: en, level: newLevel })}
        />
      </details>
    </div>
  );
}
