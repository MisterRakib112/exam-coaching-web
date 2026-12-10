"use client";

import { Check, CircleAlert, Download, Upload } from "lucide-react";
import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import { importQuestionRows } from "@/lib/actions/teacher";
import { parseCsv, toCsv } from "@/lib/csv";
import type { QuestionInput } from "@/lib/api";

const COLUMNS = [
  "medium",
  "topic_id",
  "stem",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "correct",
  "explanation",
  "difficulty",
  "marks",
] as const;

type RowError = keyof Dictionary["importPage"]["errors"];

interface ParsedRow {
  line: number;
  input: QuestionInput;
  errors: RowError[];
}

const CORRECT: Record<string, string> = { a: "a", b: "b", c: "c", d: "d", ক: "a", খ: "b", গ: "c", ঘ: "d" };

function readRows(text: string, topicIds: Set<string>): ParsedRow[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const index = Object.fromEntries(header.map((h, i) => [h.trim().toLowerCase(), i]));
  const get = (row: string[], key: (typeof COLUMNS)[number]) => (row[index[key]] ?? "").trim();

  return rows.map((row, i) => {
    const medium = get(row, "medium").toLowerCase();
    const options = (["option_a", "option_b", "option_c", "option_d"] as const).map((k) => get(row, k));
    const correct = CORRECT[get(row, "correct").toLowerCase()] ?? "";
    const marksText = get(row, "marks");
    const marks = marksText === "" ? 1 : Number(marksText);
    const difficulty = get(row, "difficulty").toLowerCase();
    const input: QuestionInput = {
      language: medium === "en" ? "en" : "bn",
      topicId: get(row, "topic_id"),
      stem: get(row, "stem"),
      options,
      correctOptionId: correct,
      explanation: get(row, "explanation"),
      difficulty: difficulty === "easy" || difficulty === "hard" ? difficulty : "medium",
      marks,
    };
    const errors: RowError[] = [];
    if (medium !== "bn" && medium !== "en") errors.push("medium");
    if (!topicIds.has(input.topicId)) errors.push("topic");
    if (!input.stem) errors.push("stem");
    if (options.some((o) => !o)) errors.push("options");
    if (!correct) errors.push("correct");
    if (!input.explanation) errors.push("explanation");
    if (!Number.isFinite(marks) || marks <= 0 || marks > 10) errors.push("marks");
    return { line: i + 2, input, errors };
  });
}

export function QuestionImport({
  lang,
  topics,
  t,
  labels,
}: {
  lang: Locale;
  /** [id, "Physics · Acceleration"] */
  topics: [string, string][];
  t: Dictionary["importPage"];
  labels: { download: string; importRows: string; importRowsOne: string; bank: string; chooseFile: string; noFile: string };
}) {
  const toast = useToast();
  const [rows, setRows] = useState<ParsedRow[] | null>(null);
  const [readError, setReadError] = useState(false);
  const [fileName, setFileName] = useState("");
  const [added, setAdded] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const topicIds = new Set(topics.map(([id]) => id));
  const valid = rows?.filter((r) => r.errors.length === 0) ?? [];
  const n = (v: number) => formatNumber(v, lang);

  function downloadTemplate() {
    const csv = toCsv([
      [...COLUMNS],
      ["bn", "t-phy-power", "১০ সেকেন্ডে $500\\ \\text{J}$ কাজ করলে ক্ষমতা কত?", "$5\\ \\text{W}$", "$50\\ \\text{W}$", "$500\\ \\text{W}$", "$5000\\ \\text{W}$", "b", "$P = W/t = 500/10 = 50\\ \\text{W}$", "easy", "1"],
      ["en", "t-hm-log", "What is $\\log_3 9$?", "$1$", "$2$", "$3$", "$9$", "b", "$3^2 = 9$, so $\\log_3 9 = 2$.", "medium", "1"],
    ]);
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "questions-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onFile(file: File | undefined) {
    setAdded(null);
    setReadError(false);
    if (!file) return setRows(null);
    try {
      setRows(readRows(await file.text(), topicIds));
    } catch {
      setRows(null);
      setReadError(true);
    }
  }

  function importValid() {
    startTransition(async () => {
      const result = await importQuestionRows(valid.map((r) => r.input));
      setAdded(result.added);
      toast(fill(result.added === 1 ? t.doneOne : t.done, { n: n(result.added) }));
      setRows(null);
    });
  }

  return (
    <div className="mt-4 space-y-8">
      <section aria-labelledby="step1">
        <h2 id="step1" className="text-lg font-semibold">
          {t.step1}
        </h2>
        <p className="mt-1 text-sm">{t.step1Hint}</p>
        <Button className="mt-3" onClick={downloadTemplate}>
          <Download aria-hidden className="size-5" />
          {labels.download}
        </Button>
        <details className="mt-3 border-y border-rule">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary">{t.topicIds}</summary>
          <p className="text-sm">{t.topicIdsHint}</p>
          <ul className="mt-2 max-h-64 overflow-y-auto pb-2 text-sm">
            {topics.map(([id, name]) => (
              <li key={id} className="flex justify-between gap-3 border-b border-rule py-1">
                <span>{name}</span>
                <code className="shrink-0 font-mono text-xs select-all">{id}</code>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <section aria-labelledby="step2">
        <h2 id="step2" className="text-lg font-semibold">
          {t.step2}
        </h2>
        <p className="mt-2 font-medium" id="csv-label">
          {t.file}
        </p>
        <p id="csv-hint" className="text-sm">
          {t.fileHint}
        </p>
        {/* Our own button text (the browser's "Choose file" is not translated). */}
        <div className="mt-1.5 flex flex-wrap items-center gap-3">
          <label
            htmlFor="csv-file"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-primary bg-white px-4 text-sm font-semibold text-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary"
          >
            <Upload aria-hidden className="size-5" />
            {labels.chooseFile}
            <input
              id="csv-file"
              type="file"
              accept=".csv,text/csv"
              aria-labelledby="csv-label"
              aria-describedby="csv-hint"
              onChange={(e) => {
                setFileName(e.target.files?.[0]?.name ?? "");
                onFile(e.target.files?.[0]);
              }}
              className="sr-only"
            />
          </label>
          <span className="min-w-0 truncate text-sm">{fileName || labels.noFile}</span>
        </div>
        {readError && (
          <p role="alert" className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <CircleAlert aria-hidden className="size-4" />
            {t.readError}
          </p>
        )}
      </section>

      <section aria-labelledby="step3">
        <h2 id="step3" className="text-lg font-semibold">
          {t.step3}
        </h2>
        {added !== null && (
          <div role="status" className="mt-2 border-l-4 border-primary bg-white px-3 py-2">
            <p className="font-semibold">{fill(added === 1 ? t.doneOne : t.done, { n: n(added) })}</p>
            <ButtonLink href={`/${lang}/teacher/questions`} variant="ghost" className="mt-1 -ml-4">
              {labels.bank}
            </ButtonLink>
          </div>
        )}
        {rows && rows.length === 0 && <EmptyState className="mt-2" title={t.empty} message={t.emptyMessage} />}
        {rows && rows.length > 0 && (
          <>
            <p role="status" className="mt-2 text-sm font-semibold tabular-nums">
              {fill(t.rowsReady, { valid: n(valid.length), total: n(rows.length) })}
            </p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[20rem] border-collapse text-sm">
                <thead>
                  <tr className="border-y border-ink text-left">
                    <th scope="col" className="w-12 py-2 pr-2 font-semibold">{t.row}</th>
                    <th scope="col" className="py-2 pr-2 font-semibold">{t.question}</th>
                    <th scope="col" className="py-2 font-semibold">{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.line} className="border-b border-rule align-top">
                      <td className="py-2 pr-2 tabular-nums">{n(r.line)}</td>
                      <td className="py-2 pr-2" lang={r.input.language}>
                        <span className="line-clamp-2">{r.input.stem || "—"}</span>
                      </td>
                      <td className="py-2">
                        {r.errors.length === 0 ? (
                          <span className="flex items-center gap-1 font-semibold text-primary">
                            <Check aria-hidden className="size-4" />
                            {t.ready}
                          </span>
                        ) : (
                          <ul className="space-y-0.5">
                            {r.errors.map((e) => (
                              <li key={e} className="flex items-start gap-1 font-semibold">
                                <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                                {t.errors[e]}
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {valid.length === 0 && <p className="mt-3 text-sm font-semibold">{t.noValid}</p>}
            <Button variant="primary" size="lg" full className="mt-4" disabled={!valid.length || pending} onClick={importValid}>
              {pending ? t.importing : fill(valid.length === 1 ? labels.importRowsOne : labels.importRows, { n: n(valid.length) })}
            </Button>
          </>
        )}
      </section>
    </div>
  );
}
