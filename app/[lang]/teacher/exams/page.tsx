import { Plus } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { TeacherExamRow } from "@/components/teacher/teacher-exam-row";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList } from "@/components/ui/ruled-list";
import { PageTitle } from "@/components/ui/section";
import { Tabs } from "@/components/ui/tabs";
import { formatNumber, type Dictionary, type Locale } from "@/i18n";
import { getTeacherExams, type TeacherExamStats } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function TeacherExamsPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>{t.nav.exams}</PageTitle>
        <ButtonLink href={`/${lang}/teacher/exams/new`} variant="primary">
          <Plus aria-hidden className="size-5" />
          {t.actions.createExam}
        </ButtonLink>
      </div>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <ExamList lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function ExamList({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("teacher");
  const exams = await getTeacherExams(user.id);
  const live = exams.filter((e) => e.exam.status === "live");
  const upcoming = exams.filter((e) => e.exam.status === "upcoming");
  const finished = exams.filter((e) => e.exam.status === "finished").reverse();

  const list = (rows: TeacherExamStats[], title: string, message: string) =>
    rows.length ? (
      <RuledList>
        {rows.map((s) => (
          <TeacherExamRow key={s.exam.id} stats={s} lang={lang} t={t} />
        ))}
      </RuledList>
    ) : (
      <EmptyState title={title} message={message} />
    );
  const label = (text: string, count: number): ReactNode => (
    <>
      {text}{" "}
      <span className="tabular-nums">({formatNumber(count, lang)})</span>
    </>
  );

  return (
    <div className="mt-4">
      <Tabs
        label={t.nav.exams}
        defaultTab={live.length ? "live" : "upcoming"}
        tabs={[
          { id: "live", label: label(t.exam.live, live.length), content: list(live, t.analysis.emptyLive, t.analysis.emptyLiveMessage) },
          {
            id: "upcoming",
            label: label(t.exam.upcoming, upcoming.length),
            content: list(upcoming, t.analysis.emptyUpcoming, t.analysis.emptyUpcomingMessage),
          },
          {
            id: "finished",
            label: label(t.exam.finished, finished.length),
            content: list(finished, t.analysis.emptyFinished, t.analysis.emptyFinishedMessage),
          },
        ]}
      />
    </div>
  );
}
