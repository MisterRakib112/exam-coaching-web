"use client";

import { Check, Clock, Flag, LayoutGrid } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/field";
import { Spinner } from "@/components/ui/feedback";
import { MathText } from "@/components/ui/math-text";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatClock, formatNumber } from "@/i18n/format";
import { submitExam, startExam } from "@/lib/actions/exam";
import { cx } from "@/lib/cx";
import { examStorageKey, readSavedExam, writeSavedExam, type SavedExam } from "@/lib/exam-storage";
import type { ExamQuestion } from "@/types";
import { OptionList } from "./option-list";

export type ExamRunnerLabels = Dictionary["examTake"] & {
  previous: string;
  next: string;
  submit: string;
  keepGoing: string;
  close: string;
};

type Phase = "answering" | "confirm" | "submitting" | "timeUp";

/**
 * One question at a time, with a timer, a question grid and a confirm
 * step. Every change is written to localStorage at once, so a reload
 * returns to the same question with the same answers and the same clock.
 * Rendered only in the browser (see exam-runner-loader.tsx).
 */
export default function ExamRunner({
  lang,
  userId,
  examId,
  durationSec,
  questions,
  labels,
}: {
  lang: Locale;
  userId: string;
  examId: string;
  durationSec: number;
  questions: ExamQuestion[];
  labels: ExamRunnerLabels;
}) {
  const storageKey = examStorageKey(userId, examId);
  const [saved, setSaved] = useState<SavedExam>(
    () =>
      readSavedExam(storageKey) ?? {
        startedAt: Date.now(),
        answers: {},
        marked: [],
        visited: questions[0] ? [questions[0].id] : [],
        current: 0,
      },
  );
  const [now, setNow] = useState(() => Date.now());
  const [phase, setPhase] = useState<Phase>("answering");
  const [gridOpen, setGridOpen] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [failed, setFailed] = useState(false);
  const submitting = useRef(false);
  const submitRef = useRef<(reason: "manual" | "timeUp") => void>(() => {});
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const n = (v: number) => formatNumber(v, lang);
  const total = questions.length;
  const current = Math.min(saved.current, Math.max(0, total - 1));
  const question = questions[current];
  const remaining = durationSec - (now - saved.startedAt) / 1000;
  const lastMinute = remaining <= 60;
  const answeredCount = questions.filter((q) => saved.answers[q.id]).length;

  // Keep the device copy in step with every change.
  useEffect(() => {
    writeSavedExam(storageKey, saved);
  }, [storageKey, saved]);

  // Tell the server the student opened the exam (teacher's "started" count).
  useEffect(() => {
    void startExam(examId);
  }, [examId]);

  async function submit(reason: "manual" | "timeUp") {
    if (submitting.current) return;
    submitting.current = true;
    setFailed(false);
    setPhase(reason === "timeUp" ? "timeUp" : "submitting");
    const selections = Object.fromEntries(questions.map((q) => [q.id, saved.answers[q.id] ?? null]));
    try {
      // On success the action redirects to the result page.
      const result = await submitExam(lang, examId, selections, (Date.now() - saved.startedAt) / 1000);
      if (result && !result.ok) throw new Error("not submitted");
    } catch {
      submitting.current = false;
      setFailed(true);
      setPhase("answering");
    }
  }

  useEffect(() => {
    submitRef.current = submit;
  });

  // The clock. At zero, submit automatically.
  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (durationSec - (t - saved.startedAt) / 1000 <= 0) submitRef.current("timeUp");
    }, 1000);
    return () => clearInterval(id);
  }, [durationSec, saved.startedAt]);

  function update(change: (s: SavedExam) => SavedExam, showNote = false) {
    setSaved((s) => change(s));
    if (showNote) {
      setSavedNote(true);
      clearTimeout(noteTimer.current);
      noteTimer.current = setTimeout(() => setSavedNote(false), 2000);
    }
  }

  function goTo(index: number) {
    const target = questions[index];
    if (!target) return;
    update((s) => ({
      ...s,
      current: index,
      visited: s.visited.includes(target.id) ? s.visited : [...s.visited, target.id],
    }));
    window.scrollTo({ top: 0 });
  }

  function choose(optionId: string) {
    update((s) => ({ ...s, answers: { ...s.answers, [question.id]: optionId } }), true);
  }

  function toggleMark(on: boolean) {
    update(
      (s) => ({
        ...s,
        marked: on ? [...new Set([...s.marked, question.id])] : s.marked.filter((id) => id !== question.id),
      }),
      true,
    );
  }

  function statusOf(id: string) {
    if (saved.marked.includes(id)) return labels.marked;
    if (saved.answers[id]) return labels.answered;
    if (saved.visited.includes(id)) return labels.skipped;
    return labels.notSeen;
  }

  if (!question) return null;
  const isLast = current === total - 1;

  return (
    <div>
      {/* Status bar: question number, timer, all questions. */}
      <div className="sticky top-14 z-10 -mx-4 flex items-center gap-2 border-b border-rule bg-paper px-4 py-1">
        <p className="text-sm font-semibold tabular-nums">
          {fill(labels.questionOf, { n: n(current + 1), total: n(total) })}
        </p>
        <p
          role="timer"
          aria-label={labels.timeLeft}
          className={cx(
            "ml-auto flex items-center gap-1 text-lg font-semibold tabular-nums",
            lastMinute && "text-live",
          )}
        >
          <Clock aria-hidden className="size-5" />
          {formatClock(remaining, lang)}
        </p>
        <Button variant="ghost" onClick={() => setGridOpen(true)} aria-label={labels.grid} className="px-2">
          <LayoutGrid aria-hidden className="size-6" />
        </Button>
      </div>

      {failed && (
        <p role="alert" className="mt-4 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold">
          {labels.submitFailed}
        </p>
      )}

      {/* The question. */}
      <div lang={question.language} className="mt-5">
        <MathText as="p" text={question.stem} className="font-exam text-xl leading-relaxed" />
        <div className="mt-5">
          <OptionList
            name={`q-${question.id}`}
            options={question.options}
            language={question.language}
            value={saved.answers[question.id] ?? null}
            onChange={choose}
            legend={labels.options}
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Checkbox
          label={labels.markForReview}
          checked={saved.marked.includes(question.id)}
          onChange={(e) => toggleMark(e.currentTarget.checked)}
        />
        <p aria-live="polite" className="flex min-h-6 items-center gap-1 text-sm">
          {savedNote && (
            <>
              <Check aria-hidden className="size-4 text-primary" />
              {labels.saved}
            </>
          )}
        </p>
      </div>

      {/* Previous / Next. On the last question Next becomes Submit (the one primary button). */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl gap-2 px-4 py-2">
          <Button size="lg" className="flex-1" onClick={() => goTo(current - 1)} disabled={current === 0}>
            {labels.previous}
          </Button>
          {isLast ? (
            <Button size="lg" variant="primary" className="flex-1" onClick={() => setPhase("confirm")}>
              {labels.submit}
            </Button>
          ) : (
            <Button size="lg" className="flex-1" onClick={() => goTo(current + 1)}>
              {labels.next}
            </Button>
          )}
        </div>
      </div>

      {/* All questions. */}
      <Dialog
        open={gridOpen}
        onClose={() => setGridOpen(false)}
        title={labels.grid}
        closeLabel={labels.close}
        footer={
          <Button
            variant="primary"
            size="lg"
            full
            onClick={() => {
              setGridOpen(false);
              setPhase("confirm");
            }}
          >
            {labels.submit}
          </Button>
        }
      >
        <ol className="grid grid-cols-5 gap-2">
          {questions.map((q, i) => {
            const answered = Boolean(saved.answers[q.id]);
            const marked = saved.marked.includes(q.id);
            const visited = saved.visited.includes(q.id);
            return (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => {
                    goTo(i);
                    setGridOpen(false);
                  }}
                  aria-label={`${n(i + 1)}: ${statusOf(q.id)}`}
                  aria-current={i === current ? "step" : undefined}
                  className={cx(
                    "relative flex size-12 items-center justify-center text-base font-semibold tabular-nums",
                    answered && "bg-primary text-white",
                    !answered && visited && "border-2 border-dashed border-ink bg-white",
                    !answered && !visited && "border border-rule bg-white",
                    i === current && "outline-2 outline-offset-2 outline-ink",
                  )}
                >
                  {n(i + 1)}
                  {marked && (
                    <Flag aria-hidden className="absolute -top-1.5 -right-1.5 size-4 fill-you stroke-ink" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <ul className="mt-4 space-y-1 text-sm">
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-4 bg-primary" /> {labels.answered}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-4 border-2 border-dashed border-ink" /> {labels.skipped}
          </li>
          <li className="flex items-center gap-2">
            <Flag aria-hidden className="size-4 fill-you stroke-ink" /> {labels.marked}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="size-4 border border-rule bg-white" /> {labels.notSeen}
          </li>
        </ul>
      </Dialog>

      {/* Confirm before submitting. */}
      <Dialog
        open={phase === "confirm"}
        onClose={() => setPhase("answering")}
        title={labels.submitTitle}
        closeLabel={labels.close}
        footer={
          <>
            <Button size="lg" onClick={() => setPhase("answering")}>
              {labels.keepGoing}
            </Button>
            <Button size="lg" variant="primary" onClick={() => submit("manual")}>
              {labels.submit}
            </Button>
          </>
        }
      >
        <p>
          {fill(labels.submitSummary, {
            answered: n(answeredCount),
            total: n(total),
            skipped: n(total - answeredCount),
            marked: n(saved.marked.length),
          })}
        </p>
        <p className="mt-2 font-semibold">{labels.submitWarning}</p>
      </Dialog>

      {(phase === "submitting" || phase === "timeUp") && (
        <div role="status" className="fixed inset-0 z-50 flex items-center justify-center bg-paper/95 px-6">
          <p className="flex items-center gap-3 text-lg font-semibold">
            <Spinner className="size-6" />
            {phase === "timeUp" ? labels.timeUp : labels.submitting}
          </p>
        </div>
      )}
    </div>
  );
}
