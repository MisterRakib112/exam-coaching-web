import { Fragment, type ReactNode } from "react";
import { formatDigits, formatRank, type Locale } from "@/i18n";
import { cx } from "@/lib/cx";

export interface RankedRow {
  key: string;
  rank: number;
  roll?: string;
  name: ReactNode;
  /** Already formatted: "6.75 / 8", "82%". */
  value: string;
  isMe?: boolean;
  isFriend?: boolean;
}

/**
 * Pick the rows to show: the top 10, then (if you are further down) a gap
 * and your own row with two above and two below.
 */
export function topAndAroundMe<T extends { isMe?: boolean }>(rows: T[], top = 10, around = 2): (T | "gap")[] {
  const me = rows.findIndex((r) => r.isMe);
  if (me === -1 || me <= top + around) return rows.slice(0, Math.max(top, me + around + 1));
  return [...rows.slice(0, top), "gap", ...rows.slice(Math.max(top, me - around), me + around + 1)];
}

/**
 * A printed-merit-list table: rank, roll, name, value. Your row is yellow,
 * your friend's green. Roll numbers and marks use tabular numbers.
 */
export function RankedTable({
  caption,
  columns,
  rows,
  gapLabel,
  lang,
}: {
  caption: string;
  columns: { rank: string; roll: string; name: string; value: string };
  rows: (RankedRow | "gap")[];
  gapLabel: string;
  lang: Locale;
}) {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-y border-ink text-left">
          <th scope="col" className="py-2 pr-2 font-semibold">{columns.rank}</th>
          <th scope="col" className="py-2 pr-2 font-semibold">{columns.roll}</th>
          <th scope="col" className="py-2 pr-2 font-semibold">{columns.name}</th>
          <th scope="col" className="py-2 text-right font-semibold">{columns.value}</th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {rows.map((row, i) =>
          row === "gap" ? (
            <tr key={`gap-${i}`} className="border-b border-rule">
              <td colSpan={4} className="py-2 text-center text-ink/70">
                <span aria-hidden>⋮ </span>
                {gapLabel}
              </td>
            </tr>
          ) : (
            <Fragment key={row.key}>
              <tr className={cx("border-b border-rule", row.isMe && "bg-you font-semibold", row.isFriend && "bg-friend")}>
                <td className="py-2.5 pr-2 pl-1 whitespace-nowrap">{formatRank(row.rank, lang)}</td>
                <td className="py-2.5 pr-2 whitespace-nowrap">{row.roll ? formatDigits(row.roll, lang) : "—"}</td>
                <td className="py-2.5 pr-2">{row.name}</td>
                <td className="py-2.5 pr-1 text-right whitespace-nowrap">{row.value}</td>
              </tr>
            </Fragment>
          ),
        )}
      </tbody>
    </table>
  );
}
