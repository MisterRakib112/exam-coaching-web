import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/feedback";
import { RuledRow } from "@/components/ui/ruled-list";
import { fill, formatDateTime, formatNumber, formatPercent, localize, type Dictionary, type Locale } from "@/i18n";
import type { TeacherExamStats } from "@/lib/api";

/** One exam for teachers: title, batch, time, and live counts or the average. */
export function TeacherExamRow({ stats, lang, t }: { stats: TeacherExamStats; lang: Locale; t: Dictionary }) {
  const { exam, subject, batch, studentCount, started, submitted, average } = stats;
  const n = (v: number) => formatNumber(v, lang);
  return (
    <RuledRow href={`/${lang}/teacher/exams/${exam.id}`} innerClassName="flex-col items-stretch gap-1">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block font-exam leading-snug">{localize(exam.title, lang)}</span>
          <span className="text-sm">
            {localize(batch.name, lang)} · {localize(subject.name, lang)}
          </span>
        </span>
        {exam.status === "live" && <Badge tone="live">{t.exam.live}</Badge>}
      </span>
      <span className="text-sm tabular-nums">{formatDateTime(exam.startsAt, lang)}</span>
      {exam.status === "live" && (
        <>
          <span className="flex flex-wrap justify-between gap-x-3 text-sm tabular-nums">
            <span>{fill(t.teacherHome.startedOf, { n: n(started), total: n(studentCount) })}</span>
            <span className="font-semibold">{fill(t.teacherHome.submittedOf, { n: n(submitted) })}</span>
          </span>
          <ProgressBar value={submitted} max={studentCount} label={fill(t.teacherHome.submittedOf, { n: n(submitted) })} />
        </>
      )}
      {exam.status === "finished" && average !== null && (
        <span className="text-sm tabular-nums">
          {fill(t.teacherHome.averageOf, { pct: formatPercent(average, lang), n: n(submitted), total: n(studentCount) })}
        </span>
      )}
    </RuledRow>
  );
}
