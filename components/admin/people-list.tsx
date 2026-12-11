"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/ui/feedback";
import { TextInput } from "@/components/ui/field";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { Tabs } from "@/components/ui/tabs";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatDigits, formatNumber } from "@/i18n/format";

export interface PersonRow {
  id: string;
  role: "student" | "teacher";
  name: string;
  /** Both names, for search in either language. */
  searchText: string;
  roll?: string;
  phone: string;
  batches: string;
}

/** Students and teachers in two tabs, with one search box for both. */
export function PeopleList({ lang, people, t }: { lang: Locale; people: PersonRow[]; t: Dictionary["people"] }) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const match = (p: PersonRow) =>
    words.every((w) => `${p.searchText} ${p.roll ?? ""} ${p.phone} ${formatDigits(p.phone, "bn")}`.toLowerCase().includes(w));

  const list = (role: PersonRow["role"]) => {
    const rows = people.filter((p) => p.role === role && match(p));
    return (
      <>
        <p role="status" className="py-2 text-sm font-semibold tabular-nums">
          {fill(rows.length === 1 ? t.countOne : t.count, { n: formatNumber(rows.length, lang) })}
        </p>
        {rows.length === 0 ? (
          <EmptyState title={t.empty} message={t.emptyMessage} />
        ) : (
          <RuledList>
            {rows.map((p) => (
              <RuledRow key={p.id} href={`/${lang}/admin/people/${p.id}/edit`} innerClassName="items-start justify-between">
                <span className="min-w-0">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="text-sm">{p.batches || t.noBatch}</span>
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  {p.roll && <span className="block font-semibold">{formatDigits(p.roll, lang)}</span>}
                  {formatDigits(p.phone, lang)}
                </span>
              </RuledRow>
            ))}
          </RuledList>
        )}
      </>
    );
  };

  return (
    <div className="mt-4">
      <div className="relative">
        <TextInput
          id="people-search"
          type="search"
          label={t.search}
          hint={t.searchHint}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="[&_input]:pl-10"
        />
        <Search aria-hidden className="pointer-events-none absolute bottom-3.5 left-3 size-5 text-ink/60" />
      </div>
      <div className="mt-4">
        <Tabs
          label={t.students}
          tabs={[
            { id: "students", label: t.students, content: list("student") },
            { id: "teachers", label: t.teachers, content: list("teacher") },
          ]}
        />
      </div>
    </div>
  );
}
