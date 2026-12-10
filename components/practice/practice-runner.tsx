"use client";

import { Check, CircleAlert, X } from "lucide-react";
import { useRef, useState } from "react";
import { OptionList } from "@/components/exam/option-list";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProgressBar, Spinner } from "@/components/ui/feedback";
import { MathText } from "@/components/ui/math-text";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatNumber, optionLabel } from "@/i18n/format";
import { answerPractice, finishReview, practiceDone, type PracticeFeedback } from "@/lib/actions/practice";
import { cx } from "@/lib/cx";
import type { ExamQuestion, PracticeMode } from "@/types";

export type PracticeRunnerLabels = Dictionary["practice"] & {
  questionOf: string;
  options: string;
  explanation: string;
  next: string;
  seeSummary: string;
  streakNow: string;
  streakNowOne: string;
  rightLabel: string;
  wrongLabel: string;
};

interface SummaryAction {
  label: string;
  /** Without href the button starts the same questions again. */
  href?: string;
}

/**
 * Untimed practice: tap an option to answer, see right or wrong at once
 * with the explanation, then go on. A summary comes at the end. With
 * mode "review", finishing also marks today's daily review as done.
 */
export function PracticeRunner({
  lang,
  questions,
  mode,
  labels,
  primary,
  secondary,
}: {
  lang: Locale;
  questions: ExamQuestion[];
  mode: PracticeMode;
  labels: PracticeRunnerLabels;
  primary: SummaryAction;
  secondary?: SummaryAction;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);
  const [streak, setStreak] = useState<number | null>(null);
  const top = useRef<HTMLHeadingElement>(null);

  const n = (v: number) => formatNumber(v, lang);
  const question = questions[index];
  const isLast = index === questions.length - 1;

  async function choose(optionId: string) {
    if (feedback || pending) return;
    setPicked(optionId);
    setPending(true);
    setFailed(false);
    try {
      const result = await answerPractice(question.id, optionId, mode);
      if (!result) throw new Error("not saved");
      setFeedback(result);
      setResults((r) => [...r, result.isCorrect]);
    } catch {
      setPicked(null);
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  async function next() {
    if (!isLast) {
      setIndex((i) => i + 1);
      setPicked(null);
      setFeedback(null);
      top.current?.focus();
      return;
    }
    setDone(true);
    if (mode === "practice") void practiceDone();
    if (mode === "review") {
      try {
        setStreak(await finishReview());
      } catch {
        // The summary still shows; the streak will update on the next visit.
      }
    }
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setFeedback(null);
    setResults([]);
    setDone(false);
  }

  const action = (a: SummaryAction, variant: "primary" | "secondary") =>
    a.href ? (
      <ButtonLink href={a.href} variant={variant} size="lg" full>
        {a.label}
      </ButtonLink>
    ) : (
      <Button variant={variant} size="lg" full onClick={restart}>
        {a.label}
      </Button>
    );

  if (done) {
    const correct = results.filter(Boolean).length;
    return (
      <section aria-labelledby="summary-title" className="mt-4">
        <h2 id="summary-title" className="text-2xl font-semibold">
          {labels.summaryTitle}
        </h2>
        <p className="mt-2 bg-you px-3 py-2 text-lg font-semibold tabular-nums">
          {fill(labels.summaryScore, { correct: n(correct), total: n(results.length) })}
        </p>
        {streak !== null && (
          <p className="mt-2 font-semibold tabular-nums">
            {fill(streak === 1 ? labels.streakNowOne : labels.streakNow, { n: n(streak) })}
          </p>
        )}
        <ol className="mt-4 border-t border-rule">
          {questions.map((q, i) => (
            <li key={q.id} lang={q.language} className="flex items-start gap-3 border-b border-rule py-2">
              <span className="flex w-14 shrink-0 items-center gap-1 text-sm font-semibold tabular-nums" lang={lang}>
                {results[i] ? (
                  <Check aria-hidden className="size-4 text-primary" />
                ) : (
                  <X aria-hidden className="size-4" />
                )}
                {n(i + 1)}
                <span className="sr-only">{results[i] ? labels.rightLabel : labels.wrongLabel}</span>
              </span>
              <MathText text={q.stem} className="line-clamp-2 min-w-0 flex-1 font-exam" />
            </li>
          ))}
        </ol>
        <div className="mt-6 space-y-3">
          {action(primary, "primary")}
          {secondary && action(secondary, "secondary")}
        </div>
      </section>
    );
  }

  const correctIndex = feedback ? question.options.findIndex((o) => o.id === feedback.correctOptionId) : -1;

  return (
    <div className="mt-4">
      <h2 ref={top} tabIndex={-1} className="text-sm font-semibold tabular-nums">
        {fill(labels.questionOf, { n: n(index + 1), total: n(questions.length) })}
      </h2>
      <ProgressBar value={index} max={questions.length} label={labels.questionOf} className="mt-2" />

      <div lang={question.language} className="mt-5">
        <MathText as="p" text={question.stem} className="font-exam text-xl leading-relaxed" />
        <div className="mt-5">
          <OptionList
            name={`practice-${question.id}`}
            options={question.options}
            language={question.language}
            value={picked}
            onChange={choose}
            legend={labels.options}
            reveal={feedback ? { correctOptionId: feedback.correctOptionId } : undefined}
            labels={{ right: labels.rightLabel, wrong: labels.wrongLabel }}
          />
        </div>
      </div>

      <div aria-live="polite" className="mt-4">
        {pending && (
          <p className="flex items-center gap-2 text-sm">
            <Spinner />
            {labels.checking}
          </p>
        )}
        {failed && (
          <p role="alert" className="flex items-center gap-2 text-sm font-semibold">
            <CircleAlert aria-hidden className="size-4" />
            {labels.saveFailed}
          </p>
        )}
        {feedback && (
          <div className={cx("border-l-4 bg-white px-3 py-3", feedback.isCorrect ? "border-primary" : "border-ink")}>
            <p className={cx("flex items-center gap-2 font-semibold", feedback.isCorrect && "text-primary")}>
              {feedback.isCorrect ? <Check aria-hidden className="size-5" /> : <X aria-hidden className="size-5" />}
              {feedback.isCorrect
                ? labels.right
                : `${labels.wrong} ${fill(labels.rightAnswerIs, { letter: optionLabel(correctIndex, question.language) })}`}
            </p>
            <p className="mt-2 text-sm font-semibold">{labels.explanation}</p>
            <MathText as="p" text={feedback.explanation} className="mt-1 leading-relaxed" />
          </div>
        )}
      </div>

      {feedback && (
        <div className="mt-6">
          <Button variant="primary" size="lg" full onClick={next}>
            {isLast ? labels.seeSummary : labels.next}
          </Button>
        </div>
      )}
    </div>
  );
}
