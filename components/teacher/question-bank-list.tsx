"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { Select, TextInput } from "@/components/ui/field";
import { MathText } from "@/components/ui/math-text";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/config";

export interface BankItem {
  id: string;
  language: "bn" | "en";
  difficulty: "easy" | "medium" | "hard";
  marks: number;
  paired: boolean;
  stem: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
  /** "Physics · Motion · Acceleration" in the reader's language. */
  path: string;
}

export interface BankTree {
  id: string;
  name: string;
  chapters: { id: string; name: string; topics: { id: string; name: string }[] }[];
}

/** Search + five filters over the question bank, done in the browser. */
export function QuestionBankList({
  lang,
  items,
  tree,
  t,
}: {
  lang: Locale;
  items: BankItem[];
  tree: BankTree[];
  t: Dictionary["bank"];
}) {
  const [query, setQuery] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [medium, setMedium] = useState("");
  const [difficulty, setDifficulty] = useState("");

  const subject = tree.find((s) => s.id === subjectId);
  const chapter = subject?.chapters.find((c) => c.id === chapterId);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter(
      (q) =>
        (!subjectId || q.subjectId === subjectId) &&
        (!chapterId || q.chapterId === chapterId) &&
        (!topicId || q.topicId === topicId) &&
        (!medium || q.language === medium) &&
        (!difficulty || q.difficulty === difficulty) &&
        words.every((w) => `${q.stem} ${q.path}`.toLowerCase().includes(w)),
    );
  }, [items, query, subjectId, chapterId, topicId, medium, difficulty]);

  const filtered = Boolean(query || subjectId || chapterId || topicId || medium || difficulty);
  const level = { easy: t.easy, medium: t.medium_, hard: t.hard };

  function clear() {
    setQuery("");
    setSubjectId("");
    setChapterId("");
    setTopicId("");
    setMedium("");
    setDifficulty("");
  }

  return (
    <div className="mt-4">
      <div className="relative">
        <TextInput
          id="bank-search"
          type="search"
          label={t.search}
          hint={t.searchHint}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="[&_input]:pl-10"
        />
        <Search aria-hidden className="pointer-events-none absolute bottom-3.5 left-3 size-5 text-ink/60" />
      </div>

      <fieldset className="mt-4">
        <legend className="font-medium">{t.filters}</legend>
        <div className="mt-1 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            id="bank-subject"
            label={t.allSubjects}
            hideLabel
            placeholder={t.allSubjects}
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setChapterId("");
              setTopicId("");
            }}
            options={tree.map((s) => ({ value: s.id, label: s.name }))}
          />
          <Select
            id="bank-chapter"
            label={t.allChapters}
            hideLabel
            placeholder={t.allChapters}
            value={chapterId}
            disabled={!subject}
            onChange={(e) => {
              setChapterId(e.target.value);
              setTopicId("");
            }}
            options={(subject?.chapters ?? []).map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            id="bank-topic"
            label={t.allTopics}
            hideLabel
            placeholder={t.allTopics}
            value={topicId}
            disabled={!chapter}
            onChange={(e) => setTopicId(e.target.value)}
            options={(chapter?.topics ?? []).map((x) => ({ value: x.id, label: x.name }))}
          />
          <Select
            id="bank-medium"
            label={t.medium}
            hideLabel
            placeholder={t.allMediums}
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            options={[
              { value: "bn", label: t.bangla },
              { value: "en", label: t.english },
            ]}
          />
          <Select
            id="bank-difficulty"
            label={t.difficulty}
            hideLabel
            placeholder={t.allDifficulties}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            options={(["easy", "medium", "hard"] as const).map((d) => ({ value: d, label: level[d] }))}
          />
        </div>
      </fieldset>

      <div className="mt-4 flex min-h-11 items-center justify-between gap-3">
        <p role="status" className="text-sm font-semibold tabular-nums">
          {fill(shown.length === 1 ? t.countOne : t.count, { n: formatNumber(shown.length, lang) })}
        </p>
        {filtered && (
          <Button variant="ghost" onClick={clear}>
            {t.clear}
          </Button>
        )}
      </div>

      {shown.length === 0 ? (
        <EmptyState title={t.empty} message={t.emptyMessage} />
      ) : (
        <RuledList>
          {shown.slice(0, 200).map((q) => (
            <RuledRow key={q.id} href={`/${lang}/teacher/questions/${q.id}/edit`} innerClassName="flex-col items-stretch gap-1">
              <span lang={q.language}>
                <MathText text={q.stem} className="line-clamp-2 font-exam leading-snug" />
              </span>
              <span className="text-xs text-ink/80">{q.path}</span>
              <span className="flex flex-wrap gap-1.5">
                <Badge>{q.language === "bn" ? t.bangla : t.english}</Badge>
                <Badge>{level[q.difficulty]}</Badge>
                <Badge>{fill(q.marks === 1 ? t.marksOne : t.marks, { n: formatNumber(q.marks, lang) })}</Badge>
                {q.paired && <Badge tone="primary">{t.paired}</Badge>}
              </span>
            </RuledRow>
          ))}
        </RuledList>
      )}
    </div>
  );
}
