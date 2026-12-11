"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, RadioGroup, TextInput } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { saveBatch } from "@/lib/actions/admin";
import type { BatchError } from "@/lib/api";
import type { Language, Level } from "@/types";

type Labels = Dictionary["batchAdmin"] & { create: string; cancel: string; mediumNames: Record<Language, string> };

/** Create a batch: names, level, medium, year and the level's subjects. */
export function BatchForm({
  subjects,
  defaultYear,
  listHref,
  labels,
}: {
  subjects: { id: string; name: string; level: Level }[];
  defaultYear: number;
  listHref: string;
  labels: Labels;
}) {
  const router = useRouter();
  const toast = useToast();
  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [level, setLevel] = useState<Level>("SSC");
  const [medium, setMedium] = useState<Language>("bn");
  const [year, setYear] = useState(defaultYear);
  const [subjectIds, setSubjectIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<BatchError[]>([]);
  const [pending, startTransition] = useTransition();
  const err = (k: BatchError) => (errors.includes(k) ? labels.errors[k] : undefined);
  const levelSubjects = subjects.filter((s) => s.level === level);

  function submit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await saveBatch({ nameBn, nameEn, level, medium, year, subjectIds });
      if (result.ok) {
        toast(labels.created);
        router.push(`${listHref}/${result.id}`);
      } else {
        setErrors(result.errors);
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4 max-w-xl space-y-5">
      {errors.length > 0 && (
        <p role="alert" className="flex items-start gap-2 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {labels.errorSummary}
        </p>
      )}
      <TextInput id="b-name-bn" lang="bn" label={labels.nameBn} hint={labels.nameHint} value={nameBn} onChange={(e) => setNameBn(e.target.value)} error={err("name")} />
      <TextInput id="b-name-en" lang="en" label={labels.nameEn} value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
      <RadioGroup
        name="level"
        legend={labels.level}
        value={level}
        onChange={(v) => {
          setLevel(v as Level);
          setSubjectIds([]);
        }}
        options={[
          { value: "SSC", label: "SSC" },
          { value: "HSC", label: "HSC" },
        ]}
        error={err("level")}
      />
      <RadioGroup
        name="medium"
        legend={labels.medium}
        value={medium}
        onChange={(v) => setMedium(v as Language)}
        options={[
          { value: "bn", label: labels.mediumNames.bn },
          { value: "en", label: labels.mediumNames.en },
        ]}
        error={err("medium")}
      />
      <p className="-mt-3 text-sm">{labels.mediumHint}</p>
      <TextInput
        id="b-year"
        type="number"
        inputMode="numeric"
        min={2020}
        max={2040}
        label={labels.year}
        value={Number.isFinite(year) ? year : ""}
        onChange={(e) => setYear(e.target.value === "" ? NaN : Number(e.target.value))}
        error={err("year")}
        className="max-w-40 [&_input]:tabular-nums"
      />
      <fieldset>
        <legend className="font-medium">{labels.subjects}</legend>
        <p className="text-sm">{labels.subjectsHint}</p>
        {levelSubjects.map((s) => (
          <Checkbox
            key={s.id}
            label={s.name}
            checked={subjectIds.includes(s.id)}
            onChange={(e) => setSubjectIds((list) => (e.target.checked ? [...list, s.id] : list.filter((x) => x !== s.id)))}
          />
        ))}
        {err("subjects") && <p className="text-sm font-semibold">{err("subjects")}</p>}
      </fieldset>
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href={listHref} variant="secondary" size="lg">
          {labels.cancel}
        </ButtonLink>
        <Button type="submit" variant="primary" size="lg" disabled={pending} className="sm:flex-1">
          {pending ? labels.saving : labels.create}
        </Button>
      </div>
    </form>
  );
}
