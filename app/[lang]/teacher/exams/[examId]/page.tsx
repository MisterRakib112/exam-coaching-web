import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { AutoRefresh } from "@/components/teacher/auto-refresh";
import { BelowMark } from "@/components/teacher/below-mark";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading, ProgressBar } from "@/components/ui/feedback";
import { MathText } from "@/components/ui/math-text";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { Section } from "@/components/ui/section";
import {
  fill,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatRelative,
  localize,
  optionLabel,
  type Dictionary,
  type Locale,
} from "@/i18n";
import { getExamAnalysis, getNow } from "@/lib/api";
import { requireUser } from "@/lib/auth";

type Params = PageProps<"/[lang]/teacher/exams/[examId]">["params"];

export default async function ExamAnalysisPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/teacher/exams`} label={t.nav.exams} />
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Analysis params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Analysis({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const [{ examId }, user] = await Promise.all([params, requireUser("teacher")]);
  const [a, now] = await Promise.all([getExamAnalysis(examId, user.id), getNow()]);
  if (!a) {
    return (
      <EmptyState
        title={t.analysis.notFound}
        message={t.analysis.notFoundMessage}
        action={<ButtonLink href={`/${lang}/teacher/exams`}>{t.nav.exams}</ButtonLink>}
      />
    );
  }

  const { exam } = a;
  const n = (v: number) => formatNumber(v, lang, { maximumFractionDigits: 2 });

  return (
    <>
      <Badge tone={exam.status === "live" ? "live" : "neutral"}>{t.exam[exam.status]}</Badge>
      <h1 className="mt-2 font-exam text-2xl leading-snug">{localize(exam.title, lang)}</h1>
      <p className="mt-1 text-sm tabular-nums">
        {localize(a.batch.name, lang)} · {localize(a.subject.name, lang)} · {formatDateTime(exam.startsAt, lang)}
      </p>

      {/* Live: counts that refresh themselves. */}
      {exam.status === "live" && (
        <Section title={t.analysis.liveCount}>
          <AutoRefresh seconds={15} note={t.analysis.autoRefresh} label={t.analysis.refresh} />
          <dl className="mt-2 grid grid-cols-3 border-t border-l border-rule text-center">
            {(
              [
                [t.analysis.writing, a.started - a.submitted],
                [t.analysis.submittedShort, a.submitted],
                [t.analysis.notStartedShort, a.studentCount - a.started],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse border-r border-b border-rule px-2 py-3">
                <dt className="text-xs">{label}</dt>
                <dd className="text-2xl font-semibold tabular-nums">{n(value)}</dd>
              </div>
            ))}
          </dl>
          <ProgressBar
            value={a.submitted}
            max={a.studentCount}
            label={fill(t.teacherHome.submittedOf, { n: n(a.submitted) })}
            className="mt-3"
          />
          <p className="mt-1 text-sm tabular-nums">
            {fill(t.teacherHome.startedOf, { n: n(a.started), total: n(a.studentCount) })}
          </p>
        </Section>
      )}

      {exam.status === "upcoming" && (
        <p className="mt-4 border-l-4 border-ink bg-white px-3 py-2 text-sm">
          {fill(t.analysis.upcomingNote, { when: formatRelative(exam.startsAt, now, lang) })}
        </p>
      )}

      {/* Finished: the full analysis. */}
      {exam.status === "finished" &&
        (a.submitted === 0 ? (
          <EmptyState className="mt-6" title={t.analysis.noSubmissions} message={t.analysis.noSubmissionsMessage} />
        ) : (
          <>
            <Section title={t.analysis.summary}>
              <dl className="grid grid-cols-2 border-t border-l border-rule">
                <div className="border-r border-b border-rule px-3 py-2">
                  <dt className="text-sm">{t.analysis.average}</dt>
                  <dd className="text-lg font-semibold tabular-nums">{formatPercent(a.average ?? 0, lang)}</dd>
                </div>
                <div className="border-r border-b border-rule px-3 py-2">
                  <dt className="text-sm">{t.analysis.took}</dt>
                  <dd className="text-lg font-semibold tabular-nums">
                    {n(a.submitted)} / {n(a.studentCount)}
                  </dd>
                </div>
              </dl>
            </Section>

            <Section title={t.analysis.perQuestion}>
              <ol className="border-t border-rule">
                {a.questions.map((q, i) => {
                  const wrongIndex = q.mostWrong ? q.question.options.findIndex((o) => o.id === q.mostWrong!.optionId) : -1;
                  return (
                    <li key={q.question.id} className="border-b border-rule py-3">
                      <div className="flex items-start gap-3">
                        <span className="w-6 shrink-0 text-sm font-semibold tabular-nums">{n(i + 1)}</span>
                        <div className="min-w-0 flex-1">
                          <span lang={q.question.language}>
                            <MathText text={q.question.stem} className="line-clamp-2 font-exam leading-snug" />
                          </span>
                          <div className="mt-2 flex items-center gap-3">
                            <ProgressBar value={q.correctPct} label={fill(t.analysis.correctPct, { pct: formatPercent(q.correctPct, lang) })} className="flex-1" />
                            <span className="w-20 shrink-0 text-right text-sm font-semibold tabular-nums">
                              {fill(t.analysis.correctPct, { pct: formatPercent(q.correctPct, lang) })}
                            </span>
                          </div>
                          <p className="mt-1 text-sm">
                            {q.mostWrong
                              ? fill(q.mostWrong.count === 1 ? t.analysis.mostWrongOne : t.analysis.mostWrong, {
                                  letter: optionLabel(wrongIndex, q.question.language),
                                  n: n(q.mostWrong.count),
                                })
                              : t.analysis.noWrong}
                            {q.skipped > 0 && ` · ${fill(t.analysis.skipped, { n: n(q.skipped) })}`}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Section>

            <Section title={t.analysis.weakTopics}>
              <p className="mb-2 text-sm">{t.analysis.weakTopicsNote}</p>
              <RuledList>
                {a.topics.map((s) => {
                  const pct = formatPercent((s.correct / s.total) * 100, lang);
                  return (
                    <RuledRow key={s.topic.id} innerClassName="flex-col items-stretch gap-1.5">
                      <span className="flex justify-between gap-3">
                        <span>{localize(s.topic.name, lang)}</span>
                        <span className="shrink-0 text-sm font-semibold tabular-nums">{fill(t.analysis.correctPct, { pct })}</span>
                      </span>
                      <ProgressBar value={s.correct} max={s.total} label={`${localize(s.topic.name, lang)}: ${pct}`} />
                    </RuledRow>
                  );
                })}
              </RuledList>
            </Section>

            <Section title={t.analysis.belowTitle}>
              <BelowMark
                lang={lang}
                total={exam.totalMarks}
                initial={Math.round(exam.totalMarks * 0.4 * 4) / 4}
                students={a.students.map((s) => ({
                  id: s.user.id,
                  roll: s.user.roll,
                  name: localize(s.user.name, lang),
                  score: s.score,
                }))}
                labels={{
                  label: t.analysis.belowLabel,
                  hint: t.analysis.belowHint,
                  count: t.analysis.belowCount,
                  countOne: t.analysis.belowCountOne,
                  none: t.analysis.noneBelow,
                  missed: t.analysis.missed,
                }}
              />
            </Section>
          </>
        ))}

      {exam.status !== "finished" && (
        <Section title={t.analysis.questionsInExam}>
          <ol className="border-t border-rule">
            {a.questions.map((q, i) => (
              <li key={q.question.id} className="flex items-start gap-3 border-b border-rule py-2">
                <span className="w-6 shrink-0 text-sm font-semibold tabular-nums">{n(i + 1)}</span>
                <span className="min-w-0 flex-1" lang={q.question.language}>
                  <MathText text={q.question.stem} className="line-clamp-2 font-exam leading-snug" />
                </span>
              </li>
            ))}
          </ol>
        </Section>
      )}
    </>
  );
}
