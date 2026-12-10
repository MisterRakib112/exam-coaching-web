import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { LineChart } from "@/components/ui/line-chart";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle, Section } from "@/components/ui/section";
import {
  fill,
  formatDate,
  formatNumber,
  formatPercent,
  formatRank,
  formatScore,
  localize,
  type Dictionary,
  type Locale,
} from "@/i18n";
import { getResultsHistory } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function ResultsPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.results}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <ResultsHistory lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function ResultsHistory({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const history = await getResultsHistory(user.id);
  const base = `/${lang}/student`;
  const links = (
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      <ButtonLink href={`${base}/results/compare`} variant="secondary">
        {t.resultsPage.compare}
      </ButtonLink>
      <ButtonLink href={`${base}/leaderboard`} variant="secondary">
        {t.resultsPage.leaderboard}
      </ButtonLink>
    </div>
  );

  if (!history.length) {
    return (
      <>
        <EmptyState
          className="mt-6"
          title={t.resultsPage.empty}
          message={t.resultsPage.emptyMessage}
          action={<ButtonLink href={`${base}/exams`}>{t.nav.exams}</ButtonLink>}
        />
        {links}
      </>
    );
  }

  const short = (iso: string) => formatDate(iso, lang, { year: undefined });

  return (
    <>
      {links}

      <Section title={t.resultsPage.chartTitle}>
        <p className="mb-2 text-sm">{t.resultsPage.chartDesc}</p>
        <LineChart
          title={t.resultsPage.chartTitle}
          description={t.resultsPage.chartDesc}
          ticks={[0, 50, 100].map((v) => ({ value: v, label: formatPercent(v, lang) }))}
          points={history.map((h) => ({
            key: h.attempt.id,
            value: h.percent,
            xLabel: short(h.exam.startsAt),
            valueLabel: formatPercent(h.percent, lang),
            label: fill(t.resultsPage.pointLabel, {
              exam: localize(h.exam.title, lang),
              date: short(h.exam.startsAt),
              percent: formatPercent(h.percent, lang),
            }),
          }))}
        />
      </Section>

      {/* The same data as a list (the chart's table view), newest first. */}
      <Section title={t.resultsPage.pastExams}>
        <RuledList>
          {[...history].reverse().map((h) => (
            <RuledRow key={h.attempt.id} href={`${base}/exams/${h.exam.id}/result`} innerClassName="items-start justify-between">
              <span className="min-w-0 flex-1">
                <span className="block font-exam leading-snug">{localize(h.exam.title, lang)}</span>
                <span className="text-sm">
                  {localize(h.subject.name, lang)} · {formatDate(h.exam.startsAt, lang)}
                </span>
              </span>
              <span className="shrink-0 text-right text-sm tabular-nums">
                <span className="block text-base font-semibold">{formatPercent(h.percent, lang)}</span>
                <span className="block">{formatScore(h.attempt.score, h.exam.totalMarks, lang)}</span>
                <span className="block">
                  {fill(t.home.rankOf, { rank: formatRank(h.rank, lang), count: formatNumber(h.rankedCount, lang) })}
                </span>
              </span>
            </RuledRow>
          ))}
        </RuledList>
      </Section>
    </>
  );
}
