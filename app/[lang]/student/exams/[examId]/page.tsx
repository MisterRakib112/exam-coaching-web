import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { Section } from "@/components/ui/section";
import { fill, formatDateTime, formatNumber, formatRelative, localize, type Dictionary, type Locale } from "@/i18n";
import { getNow, getStudentExam } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function ExamIntroPage({ params }: PageProps<"/[lang]/student/exams/[examId]">) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/exams`} label={t.nav.exams} />
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <ExamIntro params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function ExamIntro({
  params,
  lang,
  t,
}: {
  params: PageProps<"/[lang]/student/exams/[examId]">["params"];
  lang: Locale;
  t: Dictionary;
}) {
  const [{ examId }, user] = await Promise.all([params, requireUser("student")]);
  const [item, now] = await Promise.all([getStudentExam(examId, user.id), getNow()]);
  const base = `/${lang}/student/exams`;

  if (!item) {
    return (
      <EmptyState
        title={t.examInfo.notFound}
        message={t.examInfo.notFoundMessage}
        action={<ButtonLink href={base}>{t.nav.exams}</ButtonLink>}
      />
    );
  }

  const { exam, subject, attemptState } = item;
  const n = (v: number) => formatNumber(v, lang, { maximumFractionDigits: 2 });
  const isLive = exam.status === "live";
  const rows: [string, string][] = [
    [t.examInfo.subject, localize(subject.name, lang)],
    [t.examInfo.date, formatDateTime(exam.startsAt, lang)],
    [t.examInfo.duration, fill(t.examInfo.minutes, { n: n(exam.durationMinutes) })],
    [t.examInfo.questions, n(exam.questionIds.length)],
    [t.examInfo.totalMarks, n(exam.totalMarks)],
    [
      t.examInfo.negative,
      exam.negativeMark > 0 ? fill(t.examInfo.negativeValue, { mark: n(exam.negativeMark) }) : t.examInfo.noNegative,
    ],
  ];

  // Status message and the one main button.
  let message: string | null = null;
  let action;
  if (attemptState === "submitted") {
    message = t.examInfo.alreadySubmitted;
    action = (
      <>
        <ButtonLink href={`${base}/${exam.id}/result`} variant="primary" size="lg" full>
          {t.actions.seeResult}
        </ButtonLink>
        <ButtonLink href={`${base}/${exam.id}/merit`} variant="secondary" size="lg" full>
          {t.actions.seeMerit}
        </ButtonLink>
      </>
    );
  } else if (isLive) {
    if (attemptState === "inProgress") message = t.examInfo.inProgress;
    action = (
      <ButtonLink href={`${base}/${exam.id}/take`} variant="primary" size="lg" full>
        {attemptState === "inProgress" ? t.actions.continueExam : t.actions.startExam}
      </ButtonLink>
    );
  } else {
    message =
      exam.status === "upcoming"
        ? fill(t.examInfo.opensWhen, { when: formatRelative(exam.startsAt, now, lang) })
        : t.examInfo.ended;
    action = (
      <>
        <Button variant="primary" size="lg" full disabled>
          {t.actions.startExam}
        </Button>
        {exam.status === "finished" && (
          <ButtonLink href={`${base}/${exam.id}/merit`} variant="secondary" size="lg" full>
            {t.actions.seeMerit}
          </ButtonLink>
        )}
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={isLive ? "live" : "neutral"}>{t.exam[exam.status]}</Badge>
      </div>
      <h1 className="mt-2 font-exam text-2xl leading-snug">{localize(exam.title, lang)}</h1>

      <dl className="mt-4 border-t border-rule">
        {rows.map(([label, value]) => (
          <div key={label} className="flex min-h-11 items-center justify-between gap-4 border-b border-rule py-2">
            <dt className="text-sm">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <Section title={t.examInfo.rules}>
        <ul className="list-disc space-y-2 pl-5">
          <li>{t.examInfo.ruleOneByOne}</li>
          <li>{t.examInfo.ruleTimer}</li>
          <li>{t.examInfo.ruleSaved}</li>
          <li>
            {exam.negativeMark > 0
              ? fill(t.examInfo.ruleNegative, { mark: n(exam.negativeMark) })
              : t.examInfo.ruleNoNegative}
          </li>
          <li>{t.examInfo.ruleOnce}</li>
        </ul>
      </Section>

      <div className="mt-8 space-y-3">
        {message && (
          <p role="status" className="border-l-4 border-ink bg-white px-3 py-2 text-sm font-medium">
            {message}
          </p>
        )}
        {action}
      </div>
    </>
  );
}
