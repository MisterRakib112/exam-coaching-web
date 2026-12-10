import { Plus } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { TeacherExamRow } from "@/components/teacher/teacher-exam-row";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getTeacherBatches, getTeacherExams } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function TeacherHomePage() {
  const { lang, t } = await getPageContext();
  return (
    <Suspense fallback={<Loading label={t.common.loading} />}>
      <TeacherHome lang={lang} t={t} />
    </Suspense>
  );
}

async function TeacherHome({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("teacher");
  const [exams, batches] = await Promise.all([getTeacherExams(user.id), getTeacherBatches(user.id)]);
  const live = exams.filter((e) => e.exam.status === "live");
  const upcoming = exams.filter((e) => e.exam.status === "upcoming");
  const recent = exams.filter((e) => e.exam.status === "finished").reverse().slice(0, 4);
  const base = `/${lang}/teacher`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>{fill(t.home.greeting, { name: localize(user.name, lang) })}</PageTitle>
        <ButtonLink href={`${base}/exams/new`} variant="primary">
          <Plus aria-hidden className="size-5" />
          {t.actions.createExam}
        </ButtonLink>
      </div>

      <Section title={t.teacherHome.liveExams} className="mt-6">
        {live.length ? (
          <RuledList>
            {live.map((s) => (
              <TeacherExamRow key={s.exam.id} stats={s} lang={lang} t={t} />
            ))}
          </RuledList>
        ) : (
          <EmptyState title={t.teacherHome.noLive} message={t.teacherHome.noLiveMessage} />
        )}
      </Section>

      <Section title={t.teacherHome.upcoming}>
        {upcoming.length ? (
          <RuledList>
            {upcoming.map((s) => (
              <TeacherExamRow key={s.exam.id} stats={s} lang={lang} t={t} />
            ))}
          </RuledList>
        ) : (
          <EmptyState title={t.teacherHome.noUpcoming} message={t.teacherHome.noUpcomingMessage} />
        )}
      </Section>

      <Section title={t.teacherHome.recentResults}>
        {recent.length ? (
          <RuledList>
            {recent.map((s) => (
              <TeacherExamRow key={s.exam.id} stats={s} lang={lang} t={t} />
            ))}
          </RuledList>
        ) : (
          <EmptyState title={t.teacherHome.noResults} message={t.teacherHome.noResultsMessage} />
        )}
      </Section>

      <Section title={t.teacherHome.batches}>
        <RuledList>
          {batches.map((b) => (
            <RuledRow key={b.id} innerClassName="justify-between">
              <span className="font-semibold">{localize(b.name, lang)}</span>
              <span className="shrink-0 text-sm tabular-nums">
                {fill(t.teacherHome.students, { n: formatNumber(b.studentCount, lang) })}
              </span>
            </RuledRow>
          ))}
        </RuledList>
      </Section>
    </>
  );
}
