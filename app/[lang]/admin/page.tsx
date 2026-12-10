import { TriangleAlert } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { EmptyState, Loading, ProgressBar } from "@/components/ui/feedback";
import { LineChart } from "@/components/ui/line-chart";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatDate, formatDigits, formatNumber, formatPercent, localize, type Dictionary, type Locale } from "@/i18n";
import { getAdminOverview } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function AdminHomePage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.adminHome.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Overview lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Overview({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("admin");
  const { batches, atRisk } = await getAdminOverview();
  const n = (v: number) => formatNumber(v, lang);
  const short = (iso: string) => formatDate(iso, lang, { year: undefined });

  return (
    <>
      <Section title={t.adminHome.participation} className="mt-6">
        <p className="mb-2 text-sm">{t.adminHome.participationNote}</p>
        <ul className="border-t border-rule">
          {batches.map((b) => (
            <li key={b.batch.id} className="border-b border-rule py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-semibold">{localize(b.batch.name, lang)}</span>
                <span className="text-sm tabular-nums">
                  {fill(t.adminHome.examsStudents, { exams: n(b.finishedExams), students: n(b.studentCount) })}
                </span>
              </div>
              {b.participation === null ? (
                <p className="mt-1 text-sm">{t.adminHome.noFinished}</p>
              ) : (
                <div className="mt-2 flex items-center gap-3">
                  <ProgressBar value={b.participation} label={fill(t.adminHome.participationValue, { pct: formatPercent(b.participation, lang) })} className="h-3 flex-1" />
                  <span className="w-28 shrink-0 text-right text-sm font-semibold tabular-nums">
                    {fill(t.adminHome.participationValue, { pct: formatPercent(b.participation, lang) })}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t.adminHome.averages}>
        <p className="mb-2 text-sm">{t.adminHome.averagesNote}</p>
        {batches.filter((b) => b.averages.length > 0).length === 0 ? (
          <EmptyState title={t.adminHome.noFinished} />
        ) : (
          // One small chart per batch (small multiples), never two series on one axis.
          <div className="space-y-6">
            {batches
              .filter((b) => b.averages.length > 0)
              .map((b) => (
                <div key={b.batch.id}>
                  <h3 className="font-semibold">{localize(b.batch.name, lang)}</h3>
                  <LineChart
                    pointTone="primary"
                    title={`${t.adminHome.averages}: ${localize(b.batch.name, lang)}`}
                    description={t.adminHome.averagesNote}
                    ticks={[0, 50, 100].map((v) => ({ value: v, label: formatPercent(v, lang) }))}
                    points={b.averages.map((a) => ({
                      key: a.examId,
                      value: a.average,
                      xLabel: short(a.startsAt),
                      valueLabel: formatPercent(a.average, lang),
                      label: fill(t.adminHome.pointLabel, {
                        exam: localize(a.title, lang),
                        date: short(a.startsAt),
                        pct: formatPercent(a.average, lang),
                      }),
                    }))}
                  />
                  {/* Table view of the same numbers. */}
                  <table className="mt-2 w-full text-sm">
                    <caption className="sr-only">{`${t.adminHome.averages}: ${localize(b.batch.name, lang)}`}</caption>
                    <tbody className="tabular-nums">
                      {b.averages.map((a) => (
                        <tr key={a.examId} className="border-b border-rule">
                          <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                            <span className="font-exam">{localize(a.title, lang)}</span>
                            <span className="block text-xs">{short(a.startsAt)}</span>
                          </th>
                          <td className="py-1.5 text-right font-semibold">{formatPercent(a.average, lang)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
          </div>
        )}
      </Section>

      <Section title={t.adminHome.atRisk}>
        <p className="mb-2 text-sm">{t.adminHome.atRiskNote}</p>
        {atRisk.length === 0 ? (
          <EmptyState title={t.adminHome.noneAtRisk} message={t.adminHome.noneAtRiskMessage} />
        ) : (
          <ul className="border-t border-rule">
            {atRisk.map((s) => (
              <li key={s.user.id} className="flex items-start gap-3 border-b border-rule py-3">
                <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {localize(s.user.name, lang)}
                    {s.user.roll && <span className="ml-2 text-sm font-normal tabular-nums">{formatDigits(s.user.roll, lang)}</span>}
                  </p>
                  <p className="text-sm">{localize(s.batch.name, lang)}</p>
                  <ul className="mt-1 text-sm">
                    {s.reasons.map((r) => (
                      <li key={r} className="tabular-nums">
                        {r === "missedTwo"
                          ? t.adminHome.missedTwo
                          : fill(t.adminHome.falling, { values: (s.falling ?? []).map((p) => formatPercent(p, lang)).join(" → ") })}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
