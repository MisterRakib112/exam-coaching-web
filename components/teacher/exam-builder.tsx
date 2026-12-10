"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { Checkbox, Select, TextInput } from "@/components/ui/field";
import { MathText } from "@/components/ui/math-text";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatNumber } from "@/i18n/format";
import { publishExam } from "@/lib/actions/teacher";
import type { ExamError } from "@/lib/api";
import { cx } from "@/lib/cx";
import type { Language } from "@/types";

export interface BuilderBatch {
  id: string;
  name: string;
  medium: Language;
  subjects: { id: string; name: string; chapters: { id: string; name: string }[] }[];
}

export interface BuilderQuestion {
  id: string;
  language: Language;
  subjectId: string;
  chapterId: string;
  topicName: string;
  stem: string;
  marks: number;
}

type Labels = Dictionary["builder"] & {
  subject: string;
  chooseSubject: string;
  publish: string;
  mediumNames: Record<Language, string>;
};

const STEP_ERRORS: Record<1 | 2, ExamError[]> = {
  1: ["title", "batch", "subject", "start", "duration", "negative"],
  2: ["questions", "medium"],
};

export function ExamBuilder({
  lang,
  batches,
  questions,
  defaultStart,
  labels,
}: {
  lang: Locale;
  batches: BuilderBatch[];
  questions: BuilderQuestion[];
  /** "2026-12-12T10:00" */
  defaultStart: string;
  labels: Labels;
}) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [batchId, setBatchId] = useState(batches.length === 1 ? batches[0].id : "");
  const [subjectId, setSubjectId] = useState("");
  const [start, setStart] = useState(defaultStart);
  const [duration, setDuration] = useState(20);
  const [negative, setNegative] = useState("0.25");
  const [shuffle, setShuffle] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [chapterFilter, setChapterFilter] = useState("");
  const [ruleChapter, setRuleChapter] = useState("");
  const [ruleCount, setRuleCount] = useState(5);
  const [ruleMessage, setRuleMessage] = useState("");
  const [errors, setErrors] = useState<ExamError[]>([]);
  const [pending, startTransition] = useTransition();
  const top = useRef<HTMLHeadingElement>(null);

  const n = (v: number) => formatNumber(v, lang);
  const batch = batches.find((b) => b.id === batchId);
  const subject = batch?.subjects.find((s) => s.id === subjectId);
  const candidates = questions.filter((q) => q.language === batch?.medium && q.subjectId === subjectId);
  const pickedQuestions = picked.map((id) => questions.find((q) => q.id === id)!).filter(Boolean);
  const totalMarks = pickedQuestions.reduce((sum, q) => sum + q.marks, 0);
  const err = (key: ExamError) => (errors.includes(key) ? labels.errors[key] : undefined);

  function go(next: 1 | 2 | 3) {
    setStep(next);
    requestAnimationFrame(() => top.current?.focus());
  }

  function checkStep(s: 1 | 2): boolean {
    const found: ExamError[] = [];
    if (s === 1) {
      if (!titleBn.trim() && !titleEn.trim()) found.push("title");
      if (!batch) found.push("batch");
      if (!subject) found.push("subject");
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start)) found.push("start");
      if (!Number.isInteger(duration) || duration < 5 || duration > 240) found.push("duration");
    } else if (!picked.length) {
      found.push("questions");
    }
    setErrors(found);
    return found.length === 0;
  }

  function toggle(id: string, on: boolean) {
    setPicked((list) => (on ? [...list, id] : list.filter((x) => x !== id)));
  }

  function addByRule() {
    const pool = candidates.filter((q) => q.chapterId === ruleChapter && !picked.includes(q.id));
    const take = pool.slice(0, Math.max(0, ruleCount));
    setPicked((list) => [...list, ...take.map((q) => q.id)]);
    setRuleMessage(take.length ? fill(labels.ruleAdded, { n: n(take.length) }) : labels.ruleNone);
  }

  function publish() {
    startTransition(async () => {
      const result = await publishExam({
        titleBn,
        titleEn,
        batchId,
        subjectId,
        startsAtLocal: start,
        durationMinutes: duration,
        negativeMark: Number(negative),
        shuffle,
        questionIds: picked,
      });
      if (result.ok) {
        toast(labels.published);
        router.push(`/${lang}/teacher/exams/${result.id}`);
      } else {
        setErrors(result.errors);
        go(result.errors.some((e) => STEP_ERRORS[1].includes(e)) ? 1 : 2);
      }
    });
  }

  const summary = (
    <p role="status" className="text-sm font-semibold tabular-nums">
      {picked.length
        ? fill(labels.selected, { n: n(picked.length), marks: n(totalMarks) })
        : labels.noneSelected}
    </p>
  );

  const stepTitle = [labels.details, labels.questions, labels.preview][step - 1];

  return (
    <div className="mt-4">
      <p className="text-sm tabular-nums">{fill(labels.stepOf, { n: n(step) })}</p>
      <h2 ref={top} tabIndex={-1} className="text-xl font-semibold">
        {stepTitle}
      </h2>
      <ol aria-hidden className="mt-2 grid grid-cols-3 gap-1">
        {[1, 2, 3].map((s) => (
          <li key={s} className={cx("h-1.5", s <= step ? "bg-primary" : "bg-rule")} />
        ))}
      </ol>

      {errors.length > 0 && (
        <p role="alert" className="mt-4 flex items-start gap-2 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {labels.errorSummary}
        </p>
      )}

      {step === 1 && (
        <div className="mt-4 space-y-4">
          <TextInput id="ex-title-bn" lang="bn" label={labels.titleBn} hint={labels.titleHint} value={titleBn} onChange={(e) => setTitleBn(e.target.value)} error={err("title")} className="[&_input]:font-exam" />
          <TextInput id="ex-title-en" lang="en" label={labels.titleEn} value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="[&_input]:font-exam" />
          <Select
            id="ex-batch"
            label={labels.batch}
            placeholder={labels.chooseBatch}
            value={batchId}
            onChange={(e) => {
              setBatchId(e.target.value);
              setSubjectId("");
              setPicked([]);
            }}
            options={batches.map((b) => ({ value: b.id, label: b.name }))}
            error={err("batch")}
          />
          <Select
            id="ex-subject"
            label={labels.subject}
            placeholder={labels.chooseSubject}
            value={subjectId}
            disabled={!batch}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setPicked([]);
            }}
            options={(batch?.subjects ?? []).map((s) => ({ value: s.id, label: s.name }))}
            error={err("subject")}
          />
          <TextInput id="ex-start" type="datetime-local" label={labels.start} hint={labels.startHint} value={start} onChange={(e) => setStart(e.target.value)} error={err("start")} />
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              id="ex-duration"
              type="number"
              inputMode="numeric"
              min={5}
              max={240}
              label={labels.duration}
              value={Number.isFinite(duration) ? duration : ""}
              onChange={(e) => setDuration(e.target.value === "" ? NaN : Number(e.target.value))}
              error={err("duration")}
            />
            <Select
              id="ex-negative"
              label={labels.negative}
              value={negative}
              onChange={(e) => setNegative(e.target.value)}
              options={["0", "0.25", "0.5", "1"].map((v) => ({
                value: v,
                label: v === "0" ? labels.negativeNone : fill(labels.negativeValue, { n: formatNumber(Number(v), lang, { maximumFractionDigits: 2 }) }),
              }))}
              error={err("negative")}
            />
          </div>
          <Checkbox label={labels.shuffle} checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} />
          <Button variant="primary" size="lg" full onClick={() => checkStep(1) && go(2)}>
            {labels.next}
          </Button>
        </div>
      )}

      {step === 2 && batch && subject && (
        <div className="mt-4 space-y-4">
          <p className="border-l-4 border-primary bg-white px-3 py-2 text-sm">
            {fill(labels.mediumNote, { medium: labels.mediumNames[batch.medium] })}
          </p>
          {candidates.length === 0 ? (
            <EmptyState title={labels.emptyBank} message={labels.emptyBankMessage} />
          ) : (
            <Tabs
              label={labels.questions}
              tabs={[
                {
                  id: "hand",
                  label: labels.byHand,
                  content: (
                    <div className="space-y-3">
                      <Select
                        id="ex-chapter-filter"
                        label={labels.chapter}
                        placeholder={labels.allChapters}
                        value={chapterFilter}
                        onChange={(e) => setChapterFilter(e.target.value)}
                        options={subject.chapters.map((c) => ({ value: c.id, label: c.name }))}
                      />
                      <ul className="border-t border-rule">
                        {candidates
                          .filter((q) => !chapterFilter || q.chapterId === chapterFilter)
                          .map((q) => (
                            <li key={q.id} className="border-b border-rule px-1">
                              <Checkbox
                                checked={picked.includes(q.id)}
                                onChange={(e) => toggle(q.id, e.target.checked)}
                                className="items-start py-2"
                                label={
                                  <span className="block" lang={q.language}>
                                    <MathText text={q.stem} className="line-clamp-2 font-exam leading-snug" />
                                    <span className="block text-xs" lang={lang}>
                                      {q.topicName}
                                    </span>
                                  </span>
                                }
                              />
                            </li>
                          ))}
                      </ul>
                    </div>
                  ),
                },
                {
                  id: "rule",
                  label: labels.byRule,
                  content: (
                    <div className="space-y-3">
                      <Select
                        id="ex-rule-chapter"
                        label={labels.chapter}
                        placeholder={labels.allChapters}
                        value={ruleChapter}
                        onChange={(e) => {
                          setRuleChapter(e.target.value);
                          setRuleMessage("");
                        }}
                        options={subject.chapters.map((c) => ({ value: c.id, label: c.name }))}
                      />
                      <TextInput
                        id="ex-rule-count"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        label={labels.ruleCount}
                        value={Number.isFinite(ruleCount) ? ruleCount : ""}
                        onChange={(e) => setRuleCount(e.target.value === "" ? NaN : Number(e.target.value))}
                      />
                      <Button onClick={addByRule} disabled={!ruleChapter || !(ruleCount > 0)}>
                        {labels.ruleAdd}
                      </Button>
                      <p aria-live="polite" className="text-sm">
                        {ruleMessage}
                      </p>
                    </div>
                  ),
                },
              ]}
            />
          )}
          <div className="sticky bottom-0 -mx-4 border-t border-rule bg-paper px-4 py-3">
            {summary}
            {err("questions") && <p className="text-sm font-semibold">{err("questions")}</p>}
            {err("medium") && <p className="text-sm font-semibold">{err("medium")}</p>}
            <div className="mt-2 flex gap-2">
              <Button size="lg" className="flex-1" onClick={() => go(1)}>
                {labels.back}
              </Button>
              <Button variant="primary" size="lg" className="flex-1" onClick={() => checkStep(2) && go(3)}>
                {labels.next}
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && batch && subject && (
        <div className="mt-4 space-y-4">
          <dl className="border-t border-rule">
            {[
              [labels.titleBn, titleBn || titleEn],
              [labels.titleEn, titleEn || titleBn],
              [labels.batch, batch.name],
              [labels.subject, subject.name],
              [labels.start, start.replace("T", " ")],
              [labels.duration, n(duration)],
              [
                labels.negative,
                negative === "0" ? labels.negativeNone : fill(labels.negativeValue, { n: formatNumber(Number(negative), lang, { maximumFractionDigits: 2 }) }),
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex min-h-11 items-center justify-between gap-4 border-b border-rule py-2">
                <dt className="text-sm">{label}</dt>
                <dd className="text-right font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {summary}
          <ol className="border-t border-rule">
            {pickedQuestions.map((q, i) => (
              <li key={q.id} className="flex items-start gap-3 border-b border-rule py-2">
                <span className="w-6 shrink-0 text-sm font-semibold tabular-nums">{n(i + 1)}</span>
                <span className="min-w-0 flex-1" lang={q.language}>
                  <MathText text={q.stem} className="line-clamp-2 font-exam leading-snug" />
                </span>
                <Button variant="ghost" className="shrink-0 px-2" onClick={() => toggle(q.id, false)}>
                  {labels.remove}
                </Button>
              </li>
            ))}
          </ol>
          <div className="flex gap-2">
            <Button size="lg" className="flex-1" onClick={() => go(2)}>
              {labels.back}
            </Button>
            <Button variant="primary" size="lg" className="flex-1" disabled={pending || !picked.length} onClick={publish}>
              {pending ? labels.publishing : labels.publish}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
