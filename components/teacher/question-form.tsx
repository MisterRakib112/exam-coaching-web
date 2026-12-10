"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { OptionList } from "@/components/exam/option-list";
import { Button, ButtonLink } from "@/components/ui/button";
import { RadioGroup, Select, TextArea, TextInput } from "@/components/ui/field";
import { MathText } from "@/components/ui/math-text";
import { useToast } from "@/components/ui/toast";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, optionLabel } from "@/i18n/format";
import { saveQuestion } from "@/lib/actions/teacher";
import type { QuestionError } from "@/lib/api";
import type { Difficulty, Language } from "@/types";
import type { BankTree } from "./question-bank-list";

export interface QuestionFormValues {
  language: Language;
  subjectId: string;
  chapterId: string;
  topicId: string;
  stem: string;
  options: string[];
  correctOptionId: string;
  explanation: string;
  difficulty: Difficulty;
  marks: number;
  pairWithId: string;
}

export interface PairCandidate {
  id: string;
  language: Language;
  topicId: string;
  stem: string;
  /** Languages it is already paired with (not counting the question being edited). */
  pairedLanguages: Language[];
}

type Labels = Dictionary["qform"] & {
  bank: Dictionary["bank"];
  subject: string;
  chapter: string;
  topic: string;
  chooseSubject: string;
  chooseChapter: string;
  chooseTopic: string;
  save: string;
  cancel: string;
  options: string;
};

const OPTION_IDS = ["a", "b", "c", "d"];

export function QuestionForm({
  questionId,
  initial,
  tree,
  candidates,
  bankHref,
  labels,
}: {
  /** null = new question */
  questionId: string | null;
  initial: QuestionFormValues;
  tree: BankTree[];
  candidates: PairCandidate[];
  bankHref: string;
  labels: Labels;
}) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<QuestionError[]>([]);
  const [pending, startTransition] = useTransition();
  const summary = useRef<HTMLParagraphElement>(null);

  const subject = tree.find((s) => s.id === v.subjectId);
  const chapter = subject?.chapters.find((c) => c.id === v.chapterId);
  const pairs = candidates.filter(
    (c) =>
      c.topicId === v.topicId && c.language !== v.language && c.id !== questionId && !c.pairedLanguages.includes(v.language),
  );
  const err = (key: QuestionError) => (errors.includes(key) ? labels.errors[key] : undefined);
  const set = <K extends keyof QuestionFormValues>(key: K, value: QuestionFormValues[K]) =>
    setV((old) => ({ ...old, [key]: value }));
  const level = { easy: labels.bank.easy, medium: labels.bank.medium_, hard: labels.bank.hard };

  function submit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await saveQuestion(questionId, {
        language: v.language,
        topicId: v.topicId,
        stem: v.stem,
        options: v.options,
        correctOptionId: v.correctOptionId,
        explanation: v.explanation,
        difficulty: v.difficulty,
        marks: v.marks,
        pairWithId: v.pairWithId || undefined,
      });
      if (result.ok) {
        toast(labels.saved);
        router.push(bankHref);
      } else {
        setErrors(result.errors);
        requestAnimationFrame(() => summary.current?.focus());
      }
    });
  }

  const hasPreview = v.stem.trim() || v.options.some((o) => o.trim());

  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        {errors.length > 0 && (
          <p
            ref={summary}
            tabIndex={-1}
            role="alert"
            className="flex items-start gap-2 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold"
          >
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {labels.errorSummary}
          </p>
        )}

        <RadioGroup
          name="medium"
          legend={labels.medium}
          value={v.language}
          onChange={(value) => setV((old) => ({ ...old, language: value as Language, pairWithId: "" }))}
          options={[
            { value: "bn", label: labels.bank.bangla },
            { value: "en", label: labels.bank.english },
          ]}
          error={err("language")}
        />

        <fieldset className="space-y-3">
          <legend className="font-medium">{labels.topic}</legend>
          <Select
            id="q-subject"
            label={labels.subject}
            placeholder={labels.chooseSubject}
            value={v.subjectId}
            onChange={(e) => setV((old) => ({ ...old, subjectId: e.target.value, chapterId: "", topicId: "", pairWithId: "" }))}
            options={tree.map((s) => ({ value: s.id, label: s.name }))}
          />
          <Select
            id="q-chapter"
            label={labels.chapter}
            placeholder={labels.chooseChapter}
            value={v.chapterId}
            disabled={!subject}
            onChange={(e) => setV((old) => ({ ...old, chapterId: e.target.value, topicId: "", pairWithId: "" }))}
            options={(subject?.chapters ?? []).map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            id="q-topic"
            label={labels.topic}
            placeholder={labels.chooseTopic}
            value={v.topicId}
            disabled={!chapter}
            required
            onChange={(e) => setV((old) => ({ ...old, topicId: e.target.value, pairWithId: "" }))}
            options={(chapter?.topics ?? []).map((x) => ({ value: x.id, label: x.name }))}
            error={err("topic")}
          />
        </fieldset>

        <TextArea
          id="q-stem"
          label={labels.stem}
          hint={labels.mathHint}
          rows={4}
          lang={v.language}
          value={v.stem}
          onChange={(e) => set("stem", e.target.value)}
          error={err("stem")}
          className="[&_textarea]:font-exam"
        />

        <fieldset className="space-y-3">
          <legend className="font-medium">{labels.options}</legend>
          {OPTION_IDS.map((id, i) => (
            <TextInput
              key={id}
              id={`q-option-${id}`}
              label={fill(labels.optionN, { letter: optionLabel(i, v.language) })}
              lang={v.language}
              value={v.options[i] ?? ""}
              onChange={(e) =>
                setV((old) => {
                  const options = [...old.options];
                  options[i] = e.target.value;
                  return { ...old, options };
                })
              }
              error={i === 0 ? err("options") : undefined}
              className="[&_input]:font-exam"
            />
          ))}
        </fieldset>

        <RadioGroup
          name="correct"
          legend={labels.correct}
          value={v.correctOptionId}
          onChange={(value) => set("correctOptionId", value)}
          options={OPTION_IDS.map((id, i) => ({
            value: id,
            label: `${optionLabel(i, v.language)}${v.options[i] ? ` — ${v.options[i].slice(0, 40)}` : ""}`,
          }))}
          error={err("correct")}
        />

        <TextArea
          id="q-explanation"
          label={labels.explanation}
          hint={labels.explanationHint}
          rows={3}
          lang={v.language}
          value={v.explanation}
          onChange={(e) => set("explanation", e.target.value)}
          error={err("explanation")}
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            id="q-difficulty"
            label={labels.difficulty}
            value={v.difficulty}
            onChange={(e) => set("difficulty", e.target.value as Difficulty)}
            options={(["easy", "medium", "hard"] as const).map((d) => ({ value: d, label: level[d] }))}
          />
          <TextInput
            id="q-marks"
            type="number"
            inputMode="numeric"
            min={1}
            max={10}
            step={1}
            label={labels.marks}
            value={Number.isFinite(v.marks) ? v.marks : ""}
            onChange={(e) => set("marks", e.target.value === "" ? NaN : Number(e.target.value))}
            error={err("marks")}
          />
        </div>

        <Select
          id="q-pair"
          label={labels.pair}
          hint={labels.pairHint}
          value={v.pairWithId}
          disabled={!v.topicId}
          onChange={(e) => set("pairWithId", e.target.value)}
          placeholder={labels.noPair}
          options={pairs.map((p) => ({ value: p.id, label: p.stem.replace(/\$[^$]*\$/g, "…").slice(0, 70) }))}
          error={err("pair")}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <ButtonLink href={bankHref} variant="secondary" size="lg">
            {labels.cancel}
          </ButtonLink>
          <Button type="submit" variant="primary" size="lg" disabled={pending} className="sm:flex-1">
            {pending ? labels.saving : labels.save}
          </Button>
        </div>
      </div>

      {/* Live preview, as students will see it. */}
      <section aria-labelledby="q-preview" className="lg:sticky lg:top-20 lg:self-start">
        <h2 id="q-preview" className="text-lg font-semibold">
          {labels.preview}
        </h2>
        <div className="mt-2 border-y border-rule bg-white px-4 py-4" lang={v.language}>
          {hasPreview ? (
            <>
              <MathText as="p" text={v.stem} className="font-exam text-lg leading-relaxed" />
              <div className="mt-3">
                <OptionList
                  name="preview"
                  options={OPTION_IDS.map((id, i) => ({ id, text: v.options[i] ?? "" }))}
                  language={v.language}
                  value={null}
                  legend={labels.options}
                  reveal={v.correctOptionId ? { correctOptionId: v.correctOptionId } : undefined}
                />
              </div>
              {v.explanation.trim() && (
                <div className="mt-3 border-l-4 border-primary px-3 py-2">
                  <p className="text-sm font-semibold">{labels.explanation}</p>
                  <MathText as="p" text={v.explanation} className="mt-1" />
                </div>
              )}
            </>
          ) : (
            <p className="text-sm">{labels.previewEmpty}</p>
          )}
        </div>
      </section>
    </form>
  );
}
