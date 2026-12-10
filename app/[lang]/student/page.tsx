import { CalendarClock, ClipboardList, Flame, RotateCcw, Video } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle, Section } from "@/components/ui/section";
import {
  fill,
  formatDateTime,
  formatNumber,
  formatRank,
  formatRelative,
  formatScore,
  formatTime,
  localize,
  type Dictionary,
  type Locale,
} from "@/i18n";
import { getDailyReview, getLatestResult, getLiveClassNow, getNow, getStreak, getStudentExams } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function StudentHomePage() {
  const { lang, t } = await getPageContext();
  return (
    <Suspense fallback={<Loading label={t.common.loading} />}>
      <HomeContent lang={lang} t={t} />
    </Suspense>
  );
}

async function HomeContent({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const batchId = user.batchIds[0];
  const [items, review, liveClass, latest, streak, now] = await Promise.all([
    getStudentExams(user.id),
    getDailyReview(user.id),
    batchId ? getLiveClassNow(batchId) : null,
    getLatestResult(user.id),
    getStreak(user.id),
    getNow(),
  ]);
  const n = (v: number) => formatNumber(v, lang);
  const base = `/${lang}/student`;

  const liveExam = items.find((i) => i.exam.status === "live" && i.attemptState !== "submitted");
  const nextExam = items.find((i) => i.exam.status === "upcoming");
  const reviewDue = !review.doneToday && review.questions.length > 0;

  return (
    <>
      <PageTitle className="mb-6">{fill(t.home.greeting, { name: localize(user.name, lang) })}</PageTitle>

      {/* 1. The one next action. Priority: live exam > today's review > next exam countdown. */}
      <Section title={t.home.nextStep}>
        <div className="border-y-2 border-ink bg-white px-4 py-4">
          {liveExam ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="live">{t.exam.live}</Badge>
                <span className="text-sm">{t.home.liveExamNow}</span>
              </div>
              <p className="mt-2 font-exam text-lg leading-snug">{localize(liveExam.exam.title, lang)}</p>
              <p className="mt-1 text-sm">
                {localize(liveExam.subject.name, lang)} ·{" "}
                {fill(t.home.endsAt, { time: formatTime(liveExam.exam.endsAt, lang) })}
              </p>
              <ButtonLink href={`${base}/exams/${liveExam.exam.id}`} variant="primary" size="lg" full className="mt-4">
                <ClipboardList aria-hidden className="size-5" />
                {t.actions.goToExam}
              </ButtonLink>
            </>
          ) : reviewDue ? (
            <>
              <p className="flex items-center gap-2 font-semibold">
                <RotateCcw aria-hidden className="size-5" />
                {t.home.reviewToday}
              </p>
              <p className="mt-1 text-sm">{fill(t.home.reviewCount, { n: n(review.questions.length) })}</p>
              <ButtonLink href={`${base}/review`} variant="primary" size="lg" full className="mt-4">
                {t.actions.startReview}
              </ButtonLink>
            </>
          ) : nextExam ? (
            <>
              <p className="flex items-center gap-2 text-sm">
                <CalendarClock aria-hidden className="size-5" />
                {t.home.nextExam} · {fill(t.home.startsWhen, { when: formatRelative(nextExam.exam.startsAt, now, lang) })}
              </p>
              <p className="mt-2 font-exam text-lg leading-snug">{localize(nextExam.exam.title, lang)}</p>
              <p className="mt-1 text-sm tabular-nums">
                {localize(nextExam.subject.name, lang)} · {formatDateTime(nextExam.exam.startsAt, lang)}
              </p>
              <ButtonLink href={`${base}/exams/${nextExam.exam.id}`} variant="primary" size="lg" full className="mt-4">
                {t.actions.seeExam}
              </ButtonLink>
            </>
          ) : (
            <EmptyState
              className="border-0 py-2"
              title={t.home.allDone}
              message={t.home.allDoneMessage}
              action={
                <ButtonLink href={`${base}/practice`} variant="primary">
                  {t.nav.practice}
                </ButtonLink>
              }
            />
          )}
        </div>
      </Section>

      {/* 2. Live class banner, only while one is running. */}
      {liveClass && (
        <Section
          title={t.home.liveClass}
          action={
            <Link href={`${base}/classes`} className="flex min-h-11 items-center text-sm text-primary underline underline-offset-4">
              {t.classes.allClasses}
            </Link>
          }
        >
          <div className="flex items-center gap-3 border-y border-rule py-3">
            <Video aria-hidden className="size-6 shrink-0 text-live" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{localize(liveClass.topic.name, lang)}</p>
              <p className="text-sm">
                {localize(liveClass.teacher.name, lang)} ·{" "}
                {fill(t.home.endsAt, { time: formatTime(liveClass.endsAt, lang) })}
              </p>
            </div>
            <ButtonLink
              href={liveClass.liveClass.joinUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              className="shrink-0"
            >
              {t.actions.join}
            </ButtonLink>
          </div>
        </Section>
      )}

      {/* 3. Latest result with rank. */}
      <Section title={t.home.latestResult}>
        {latest ? (
          <RuledList>
            <RuledRow href={`${base}/exams/${latest.exam.id}/result`} innerClassName="flex-wrap justify-between">
              <span className="min-w-0 flex-1">
                <span className="block font-exam leading-snug">{localize(latest.exam.title, lang)}</span>
                <span className="text-sm">{localize(latest.subject.name, lang)}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block font-semibold">
                  {formatScore(latest.attempt.score, latest.exam.totalMarks, lang)}
                </span>
                <span className="text-sm">
                  {fill(t.home.rankOf, { rank: formatRank(latest.rank, lang), count: n(latest.rankedCount) })}
                </span>
              </span>
            </RuledRow>
          </RuledList>
        ) : (
          <EmptyState title={t.home.noResults} message={t.home.noResultsMessage} />
        )}
      </Section>

      {/* 4. Streak. */}
      <Section title={t.home.streak}>
        <div className="flex items-center gap-3 border-y border-rule py-3">
          <Flame aria-hidden className="size-7 shrink-0 text-primary" />
          <div>
            <p className="font-semibold tabular-nums">
              {fill(streak.days === 1 ? t.home.streakDay : t.home.streakDays, { n: n(streak.days) })}
            </p>
            <p className="text-sm">
              {streak.doneToday ? t.home.streakDone : streak.days > 0 ? t.home.streakNotDone : t.home.streakZero}
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
