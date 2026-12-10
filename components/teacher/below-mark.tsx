"use client";

import { useState } from "react";
import { EmptyState } from "@/components/ui/feedback";
import { TextInput } from "@/components/ui/field";
import type { Locale } from "@/i18n/config";
import { fill, formatDigits, formatNumber } from "@/i18n/format";

export interface StudentScore {
  id: string;
  roll?: string;
  name: string;
  score: number | null;
}

/** "Show students below [ 3 ] marks": a live filter over the batch's scores. */
export function BelowMark({
  lang,
  students,
  total,
  initial,
  labels,
}: {
  lang: Locale;
  students: StudentScore[];
  total: number;
  initial: number;
  labels: { label: string; hint: string; count: string; countOne: string; none: string; missed: string };
}) {
  const [mark, setMark] = useState(initial);
  const n = (v: number) => formatNumber(v, lang, { maximumFractionDigits: 2 });
  const below = students.filter((s) => s.score !== null && s.score < mark);
  const missed = students.filter((s) => s.score === null);

  return (
    <div>
      <div className="max-w-48">
        <TextInput
          id="below-mark"
          type="number"
          inputMode="decimal"
          min={0}
          max={total}
          step={0.25}
          label={labels.label}
          hint={fill(labels.hint, { total: n(total) })}
          value={Number.isFinite(mark) ? mark : ""}
          onChange={(e) => setMark(e.target.value === "" ? NaN : Number(e.target.value))}
        />
      </div>
      <p role="status" className="mt-3 text-sm font-semibold tabular-nums">
        {fill(below.length === 1 ? labels.countOne : labels.count, { n: n(below.length), mark: n(Number.isFinite(mark) ? mark : 0) })}
      </p>
      {below.length === 0 ? (
        <EmptyState className="mt-2" title={labels.none} />
      ) : (
        <ul className="mt-2 border-t border-rule">
          {below.map((s) => (
            <li key={s.id} className="flex min-h-11 items-center gap-3 border-b border-rule py-2 text-sm">
              <span className="w-16 shrink-0 tabular-nums">{s.roll ? formatDigits(s.roll, lang) : "—"}</span>
              <span className="min-w-0 flex-1">{s.name}</span>
              <span className="shrink-0 font-semibold tabular-nums">
                {n(s.score!)} / {n(total)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {missed.length > 0 && (
        <details className="mt-3 border-y border-rule">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary">
            {labels.missed} ({n(missed.length)})
          </summary>
          <ul className="pb-2 text-sm">
            {missed.map((s) => (
              <li key={s.id} className="flex gap-3 py-1">
                <span className="w-16 shrink-0 tabular-nums">{s.roll ? formatDigits(s.roll, lang) : "—"}</span>
                <span>{s.name}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
