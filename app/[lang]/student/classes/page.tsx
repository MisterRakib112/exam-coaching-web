import { ChevronRight, PlayCircle, Video } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle, Section } from "@/components/ui/section";
import {
  fill,
  formatClock,
  formatDate,
  formatDateTime,
  formatNumber,
  formatTime,
  localize,
  type Dictionary,
  type Locale,
} from "@/i18n";
import { getRecordings, getTopic, getUpcomingClasses } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function ClassesPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.classes.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Classes lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Classes({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const batchId = user.batchIds[0];
  const [classes, recordings] = await Promise.all([
    getUpcomingClasses({ batchId }),
    getRecordings({ batchId }),
  ]);
  const live = classes.find((c) => c.isLive);
  const upcoming = classes.filter((c) => !c.isLive);
  const topicNames = new Map(
    await Promise.all(
      [...new Set(recordings.flatMap((r) => r.chapters.map((c) => c.topicId)))].map(
        async (id) => [id, (await getTopic(id))?.name] as const,
      ),
    ),
  );
  const minutes = (sec: number) => fill(t.classes.minutes, { n: formatNumber(Math.round(sec / 60), lang) });

  return (
    <>
      {/* Live class banner and the one primary button. */}
      {live && (
        <div className="mt-6 border-y-2 border-ink bg-white px-4 py-4">
          <div className="flex items-center gap-2">
            <Badge tone="live">{t.classes.liveNow}</Badge>
          </div>
          <p className="mt-2 text-lg font-semibold">{localize(live.topic.name, lang)}</p>
          <p className="text-sm">
            {localize(live.teacher.name, lang)} · {fill(t.home.endsAt, { time: formatTime(live.endsAt, lang) })}
          </p>
          <ButtonLink
            href={live.liveClass.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="lg"
            full
            className="mt-4"
            aria-describedby="join-hint"
          >
            <Video aria-hidden className="size-5" />
            {t.actions.join}
          </ButtonLink>
          <p id="join-hint" className="mt-2 text-xs">
            {t.classes.joinHint}
          </p>
        </div>
      )}

      <Section title={t.classes.upcoming} className={live ? undefined : "mt-6"}>
        {upcoming.length ? (
          <RuledList>
            {upcoming.map((c) => (
              <RuledRow key={c.liveClass.id} innerClassName="justify-between">
                <span className="min-w-0">
                  <span className="block font-semibold">{localize(c.topic.name, lang)}</span>
                  <span className="text-sm">{localize(c.teacher.name, lang)}</span>
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">{formatDateTime(c.liveClass.startsAt, lang)}</span>
              </RuledRow>
            ))}
          </RuledList>
        ) : (
          <EmptyState title={t.classes.noUpcoming} message={t.classes.noUpcomingMessage} />
        )}
      </Section>

      <Section title={t.classes.recorded}>
        {recordings.length === 0 ? (
          <EmptyState title={t.classes.noRecorded} message={t.classes.noRecordedMessage} />
        ) : (
          <div className="space-y-8">
            {recordings.map((rec) => (
              <article key={rec.id} aria-labelledby={`rec-${rec.id}`}>
                <h3 id={`rec-${rec.id}`} className="font-semibold">
                  {localize(rec.title, lang)}
                </h3>
                <p className="text-sm tabular-nums">
                  {formatDate(rec.recordedAt, lang)} · {minutes(rec.durationSec)}
                </p>
                {/* Placeholder player: no real video in this demo. */}
                <div
                  role="img"
                  aria-label={`${t.classes.videoPlaceholder}: ${localize(rec.title, lang)}`}
                  className="mt-2 flex aspect-video w-full flex-col items-center justify-center gap-2 bg-ink px-4 text-center text-white"
                >
                  <PlayCircle aria-hidden className="size-12 opacity-80" />
                  <span className="text-sm opacity-90">{t.classes.videoNote}</span>
                </div>
                <p className="mt-3 text-sm font-semibold">{t.classes.chapters}</p>
                <p className="text-xs">{t.classes.chapterHint}</p>
                <RuledList className="mt-1">
                  {rec.chapters.map((chapter) => {
                    const name = topicNames.get(chapter.topicId);
                    return (
                      <RuledRow key={chapter.topicId} href={`/${lang}/student/practice/${chapter.topicId}`}>
                        <span className="w-14 shrink-0 text-sm tabular-nums">{formatClock(chapter.startSec, lang)}</span>
                        <span className="min-w-0 flex-1">{name ? localize(name, lang) : chapter.topicId}</span>
                        <span className="flex shrink-0 items-center text-sm text-primary">
                          {t.nav.practice}
                          <ChevronRight aria-hidden className="size-4" />
                        </span>
                      </RuledRow>
                    );
                  })}
                </RuledList>
              </article>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
