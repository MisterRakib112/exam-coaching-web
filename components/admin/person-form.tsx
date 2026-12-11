"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, RadioGroup, Select, TextInput } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill } from "@/i18n/format";
import { savePerson } from "@/lib/actions/admin";
import type { PersonError } from "@/lib/api";

export interface PersonValues {
  role: "student" | "teacher";
  nameBn: string;
  nameEn: string;
  phone: string;
  roll: string;
  batchIds: string[];
}

type Labels = Dictionary["people"] & { roleNames: { student: string; teacher: string }; save: string; cancel: string };

export function PersonForm({
  personId,
  initial,
  batches,
  password,
  listHref,
  labels,
}: {
  /** null = new person */
  personId: string | null;
  initial: PersonValues;
  batches: { id: string; name: string }[];
  password: string;
  listHref: string;
  labels: Labels;
}) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<PersonError[]>([]);
  const [pending, startTransition] = useTransition();
  const summary = useRef<HTMLParagraphElement>(null);
  const err = (...keys: PersonError[]) => {
    const key = keys.find((k) => errors.includes(k));
    return key ? labels.errors[key] : undefined;
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await savePerson(personId, v);
      if (result.ok) {
        toast(labels.saved);
        router.push(listHref);
      } else {
        setErrors(result.errors);
        requestAnimationFrame(() => summary.current?.focus());
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4 max-w-xl space-y-5">
      {errors.length > 0 && (
        <p ref={summary} tabIndex={-1} role="alert" className="flex items-start gap-2 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {labels.errorSummary}
        </p>
      )}

      {personId === null && (
        <RadioGroup
          name="role"
          legend={labels.role}
          value={v.role}
          onChange={(role) => setV((old) => ({ ...old, role: role as PersonValues["role"], batchIds: [] }))}
          options={[
            { value: "student", label: labels.roleNames.student },
            { value: "teacher", label: labels.roleNames.teacher },
          ]}
          error={err("role")}
        />
      )}

      <TextInput id="p-name-bn" lang="bn" label={labels.nameBn} hint={labels.nameHint} value={v.nameBn} onChange={(e) => setV({ ...v, nameBn: e.target.value })} error={err("name")} />
      <TextInput id="p-name-en" lang="en" label={labels.nameEn} value={v.nameEn} onChange={(e) => setV({ ...v, nameEn: e.target.value })} />
      <TextInput
        id="p-phone"
        type="tel"
        inputMode="tel"
        label={labels.phone}
        hint={labels.phoneHint}
        value={v.phone}
        onChange={(e) => setV({ ...v, phone: e.target.value })}
        error={err("phone", "phoneTaken")}
        className="[&_input]:tabular-nums"
      />

      {v.role === "student" ? (
        <>
          <TextInput
            id="p-roll"
            inputMode="numeric"
            label={labels.roll}
            hint={labels.rollHint}
            value={v.roll}
            onChange={(e) => setV({ ...v, roll: e.target.value })}
            error={err("roll", "rollTaken")}
            className="[&_input]:tabular-nums"
          />
          <Select
            id="p-batch"
            label={labels.batch}
            placeholder={labels.chooseBatch}
            value={v.batchIds[0] ?? ""}
            onChange={(e) => setV({ ...v, batchIds: e.target.value ? [e.target.value] : [] })}
            options={batches.map((b) => ({ value: b.id, label: b.name }))}
            error={err("batch")}
          />
        </>
      ) : (
        <fieldset>
          <legend className="font-medium">{labels.teacherBatches}</legend>
          {batches.map((b) => (
            <Checkbox
              key={b.id}
              label={b.name}
              checked={v.batchIds.includes(b.id)}
              onChange={(e) =>
                setV({ ...v, batchIds: e.target.checked ? [...v.batchIds, b.id] : v.batchIds.filter((x) => x !== b.id) })
              }
            />
          ))}
          {err("batch") && <p className="text-sm font-semibold">{err("batch")}</p>}
        </fieldset>
      )}

      {personId === null && <p className="border-l-4 border-primary bg-white px-3 py-2 text-sm">{fill(labels.passwordNote, { password })}</p>}

      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href={listHref} variant="secondary" size="lg">
          {labels.cancel}
        </ButtonLink>
        <Button type="submit" variant="primary" size="lg" disabled={pending} className="sm:flex-1">
          {pending ? labels.saving : labels.save}
        </Button>
      </div>
    </form>
  );
}
