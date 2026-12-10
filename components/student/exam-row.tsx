import { Badge } from "@/components/ui/badge";
import { RuledRow } from "@/components/ui/ruled-list";
import {
  fill,
  formatDateTime,
  formatNumber,
  formatScore,
  localize,
  type Dictionary,
  type Locale,
} from "@/i18n";
import type { StudentExamItem } from "@/types";

/** One exam in a ruled list: title, subject, date, duration, marks and the student's status. */
export function ExamRow({ item, lang, t }: { item: StudentExamItem; lang: Locale; t: Dictionary }) {
  const { exam, subject, attemptState, attempt } = item;
  const n = (v: number) => formatNumber(v, lang);

  let status = null;
  if (exam.status === "live" && attemptState !== "submitted") {
    status = <Badge tone="live">{attemptState === "inProgress" ? t.examList.inProgress : t.exam.live}</Badge>;
  } else if (attemptState === "submitted" && attempt) {
    status = (
      <span className="text-right text-sm tabular-nums">
        <span className="block font-semibold">{formatScore(attempt.score, exam.totalMarks, lang)}</span>
        {t.examList.submitted}
      </span>
    );
  } else if (exam.status === "finished") {
    status = <Badge>{t.examList.missed}</Badge>;
  }

  return (
    <RuledRow href={`/${lang}/student/exams/${exam.id}`} innerClassName="items-start justify-between">
      <span className="min-w-0 flex-1">
        <span className="block font-exam leading-snug">{localize(exam.title, lang)}</span>
        <span className="mt-0.5 block text-sm">{localize(subject.name, lang)}</span>
        <span className="mt-0.5 block text-sm tabular-nums">
          {formatDateTime(exam.startsAt, lang)} · {fill(t.examInfo.minutes, { n: n(exam.durationMinutes) })} ·{" "}
          {t.exam.marks} {n(exam.totalMarks)}
        </span>
      </span>
      {status && <span className="shrink-0 pt-0.5">{status}</span>}
    </RuledRow>
  );
}
