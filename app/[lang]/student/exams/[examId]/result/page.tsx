import { Target } from "lucide-react";
import { Suspense } from "react";
import { ClearSavedExam } from "@/components/exam/clear-saved-exam";
import { QuestionReview } from "@/components/exam/question-review";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading, ProgressBar } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { Section } from "@/components/ui/section";
import {
  fill,
  formatDuration,
  formatNumber,
  formatRank,
  formatScore,
  localize,
  type Dictionary,
  type Locale,
} from "@/i18n";
import { getExamResult } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cx } from "@/lib/cx";

type Params = PageProps<"/[lang]/student/exams/[examId]/result">["params"];

export default async function ResultPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/exams`} label={t.nav.exams} />
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Result params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Result({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const [{ examId }, user] = await Promise.all([params, requireUser("student")]);
  const result = await getExamResult(examId, user.id);
  const n = (v: number) => formatNumber(v, lang);
  const examUrl = `/${lang}/student/exams/${examId}`;

  if (!result) {
    return (
      <EmptyState
        title={t.resultPage.noResult}
        message={t.resultPage.noResultMessage}
        action={<ButtonLink href={examUrl}>{t.actions.seeExam}</ButtonLink>}
      />
    );
  }

  const { exam, weakestTopic } = result;
  const answerFor = (questionId: string) =>
    result.answers.find((a) => a.questionId === questionId)?.selectedOptionId ?? null;

  const stats: { label: string; value: string; you?: boolean }[] = [
    { label: t.resultPage.score, value: formatScore(result.attempt.score, exam.totalMarks, lang), you: true },
    {
      label: t.resultPage.rank,
      value: fill(t.resultPage.rankOf, { rank: formatRank(result.rank, lang), count: n(result.rankedCount) }),
    },
    { label: t.result.correct, value: n(result.correct) },
    { label: t.result.wrong, value: n(result.wrong) },
    { label: t.result.skipped, value: n(result.skipped) },
    { label: t.resultPage.timeTaken, value: formatDuration(result.timeTakenSec, lang) },
  ];

  return (
    <>
      <ClearSavedExam userId={user.id} examId={examId} />
      <p className="text-sm">{t.resultPage.title}</p>
      <h1 className="font-exam text-2xl leading-snug">{localize(exam.title, lang)}</h1>

      {/* 1. The weakest topic and what to do about it. */}
      <div className="mt-5 border-y-2 border-ink bg-white px-4 py-4">
        {weakestTopic ? (
          <>
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Target aria-hidden className="size-5" />
              {t.resultPage.weakest}
            </p>
            <p className="mt-1 text-lg font-semibold">{localize(weakestTopic.topic.name, lang)}</p>
            <p className="mt-1 text-sm">
              {fill(t.resultPage.weakestMessage, {
                correct: n(weakestTopic.correct),
                total: n(weakestTopic.total),
                topic: localize(weakestTopic.topic.name, lang),
              })}
            </p>
            <ButtonLink
              href={`/${lang}/student/practice/${weakestTopic.topic.id}`}
              variant="primary"
              size="lg"
              full
              className="mt-4"
            >
              {t.actions.practiseTopic}
            </ButtonLink>
          </>
        ) : (
          <p className="font-semibold">{t.resultPage.allCorrect}</p>
        )}
      </div>

      {/* 2. Score, rank, counts and time. Your own score is yellow. */}
      <dl className="mt-6 grid grid-cols-2 border-t border-l border-rule">
        {stats.map((s) => (
          <div key={s.label} className={cx("border-r border-b border-rule px-3 py-2", s.you && "bg-you")}>
            <dt className="text-sm">{s.label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3">
        <ButtonLink href={`${examUrl}/merit`} variant="secondary" full>
          {t.actions.seeMerit}
        </ButtonLink>
      </div>

      {/* 3. Topic breakdown. */}
      <Section title={t.resultPage.byTopic}>
        <RuledList>
          {result.topics.map((s) => (
            <RuledRow key={s.topic.id} innerClassName="flex-col items-stretch gap-1.5">
              <span className="flex justify-between gap-3">
                <span>{localize(s.topic.name, lang)}</span>
                <span className="shrink-0 text-sm tabular-nums">
                  {fill(t.resultPage.topicScore, { correct: n(s.correct), total: n(s.total) })}
                </span>
              </span>
              <ProgressBar
                value={s.correct}
                max={s.total}
                label={`${localize(s.topic.name, lang)}: ${fill(t.resultPage.topicScore, { correct: n(s.correct), total: n(s.total) })}`}
              />
            </RuledRow>
          ))}
        </RuledList>
      </Section>

      {/* 4. Every question with the answer and explanation. */}
      <Section title={t.resultPage.everyQuestion}>
        <div className="border-t border-rule">
          {result.questions.map((q, i) => (
            <QuestionReview
              key={q.id}
              question={q}
              number={i + 1}
              selectedOptionId={answerFor(q.id)}
              lang={lang}
              t={t}
            />
          ))}
        </div>
      </Section>
    </>
  );
}
