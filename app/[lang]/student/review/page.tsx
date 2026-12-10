import { Flame } from "lucide-react";
import { Suspense } from "react";
import { practiceLabels } from "@/components/practice/labels";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { getPageContext } from "@/components/shell/page-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { fill, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getDailyReview, getStreak, toExamQuestion } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function ReviewPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.review.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Review lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Review({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const [review, streak] = await Promise.all([getDailyReview(user.id), getStreak(user.id)]);
  const n = (v: number) => formatNumber(v, lang);
  const home = `/${lang}/student`;

  const streakLine = (
    <p className="mt-2 flex items-center gap-2 font-semibold tabular-nums">
      <Flame aria-hidden className="size-5 text-primary" />
      {fill(streak.days === 1 ? t.review.streakNowOne : t.review.streakNow, { n: n(streak.days) })}
    </p>
  );

  if (review.doneToday) {
    return (
      <>
        {streakLine}
        <EmptyState
          className="mt-6"
          title={t.review.doneTitle}
          message={t.review.doneMessage}
          action={
            <ButtonLink href={home} variant="primary">
              {t.actions.goHome}
            </ButtonLink>
          }
        />
      </>
    );
  }

  if (!review.hasHistory || review.questions.length === 0) {
    return (
      <EmptyState
        className="mt-6"
        title={t.review.noHistory}
        message={t.review.noHistoryMessage}
        action={
          <ButtonLink href={`${home}/practice`} variant="primary">
            {t.nav.practice}
          </ButtonLink>
        }
      />
    );
  }

  return (
    <>
      {streakLine}
      <p className="mt-2">{fill(t.review.intro, { n: n(review.questions.length) })}</p>
      {review.dueTopics.length > 0 && (
        <div className="mt-3">
          <p className="text-sm font-semibold">{t.review.dueTopics}</p>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {review.dueTopics.map((topic) => (
              <li key={topic.id}>
                <Badge>{localize(topic.name, lang)}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
      <PracticeRunner
        lang={lang}
        questions={review.questions.map(toExamQuestion)}
        mode="review"
        labels={practiceLabels(t)}
        primary={{ label: t.actions.goHome, href: home }}
        secondary={{ label: t.actions.backToPractice, href: `${home}/practice` }}
      />
    </>
  );
}
