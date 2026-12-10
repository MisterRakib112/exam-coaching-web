import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { ClassForms } from "@/components/teacher/class-forms";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatDate, formatDateTime, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getNow, getRecordings, getSyllabusTree, getTeacherBatches, getUpcomingClasses } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function TeacherClassesPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.classes}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Classes lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Classes({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("teacher");
  const [batches, tree, classes, recordings, now] = await Promise.all([
    getTeacherBatches(user.id),
    getSyllabusTree(),
    getUpcomingClasses({ teacherId: user.id }),
    getRecordings({ teacherId: user.id }),
    getNow(),
  ]);
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const tomorrow = new Date(new Date(now).getTime() + 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const batchName = new Map(batches.map((b) => [b.id, localize(b.name, lang)]));

  return (
    <>
      <div className="mt-4">
        <ClassForms
          defaultStart={`${tomorrow}T19:00`}
          defaultDate={today}
          labels={{ ...t.schedule, scheduleClass: t.actions.scheduleClass, saveRecording: t.actions.saveRecording }}
          batches={batches.map((b) => ({
            id: b.id,
            name: localize(b.name, lang),
            topics: tree
              .filter(({ subject }) => b.subjectIds.includes(subject.id))
              .flatMap(({ subject, chapters }) =>
                chapters.flatMap(({ topics }) =>
                  topics.map((topic) => [topic.id, `${localize(subject.name, lang)} · ${localize(topic.name, lang)}`] as [string, string]),
                ),
              ),
          }))}
        />
      </div>

      <Section title={t.schedule.upcoming}>
        {classes.length === 0 ? (
          <EmptyState title={t.schedule.noUpcoming} message={t.schedule.noUpcomingMessage} />
        ) : (
          <RuledList>
            {classes.map((c) => (
              <RuledRow key={c.liveClass.id} innerClassName="items-start justify-between">
                <span className="min-w-0">
                  <span className="block font-semibold">{localize(c.topic.name, lang)}</span>
                  <span className="text-sm">{batchName.get(c.liveClass.batchId)}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 text-sm tabular-nums">
                  {c.isLive && <Badge tone="live">{t.exam.live}</Badge>}
                  {formatDateTime(c.liveClass.startsAt, lang)}
                </span>
              </RuledRow>
            ))}
          </RuledList>
        )}
      </Section>

      <Section title={t.schedule.recordings}>
        {recordings.length === 0 ? (
          <EmptyState title={t.schedule.noRecordings} message={t.schedule.noRecordingsMessage} />
        ) : (
          <RuledList>
            {recordings.map((r) => (
              <RuledRow key={r.id} innerClassName="items-start justify-between">
                <span className="min-w-0">
                  <span className="block font-semibold">{localize(r.title, lang)}</span>
                  <span className="text-sm">{batchName.get(r.batchId)}</span>
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  <span className="block">{formatDate(r.recordedAt, lang)}</span>
                  {fill(t.schedule.chapterCount, { n: formatNumber(r.chapters.length, lang) })}
                </span>
              </RuledRow>
            ))}
          </RuledList>
        )}
      </Section>
    </>
  );
}
