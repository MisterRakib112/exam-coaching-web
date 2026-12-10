import { Suspense, type ReactNode } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { ExamRow } from "@/components/student/exam-row";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList } from "@/components/ui/ruled-list";
import { PageTitle } from "@/components/ui/section";
import { Tabs } from "@/components/ui/tabs";
import { formatNumber, type Dictionary, type Locale } from "@/i18n";
import { getStudentExams } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import type { StudentExamItem } from "@/types";

export default async function StudentExamsPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.exams}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <ExamTabs lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function ExamTabs({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  if (!user.batchIds[0]) {
    return <EmptyState className="mt-4" title={t.examList.noBatch} message={t.examList.noBatchMessage} />;
  }
  const items = await getStudentExams(user.id);
  const live = items.filter((i) => i.exam.status === "live");
  const upcoming = items.filter((i) => i.exam.status === "upcoming");
  const past = items.filter((i) => i.exam.status === "finished").reverse();

  const list = (rows: StudentExamItem[], empty: { title: string; message: string; action?: ReactNode }) =>
    rows.length ? (
      <RuledList>
        {rows.map((item) => (
          <ExamRow key={item.exam.id} item={item} lang={lang} t={t} />
        ))}
      </RuledList>
    ) : (
      <EmptyState title={empty.title} message={empty.message} action={empty.action} />
    );
  const label = (text: string, count: number) => (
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
          {
            id: "live",
            label: label(t.exam.live, live.length),
            content: list(live, { title: t.examList.noLive, message: t.examList.noLiveMessage }),
          },
          {
            id: "upcoming",
            label: label(t.exam.upcoming, upcoming.length),
            content: list(upcoming, {
              title: t.examList.noUpcoming,
              message: t.examList.noUpcomingMessage,
              action: (
                <ButtonLink href={`/${lang}/student/practice`} variant="secondary">
                  {t.nav.practice}
                </ButtonLink>
              ),
            }),
          },
          {
            id: "past",
            label: label(t.examList.past, past.length),
            content: list(past, { title: t.examList.noPast, message: t.examList.noPastMessage }),
          },
        ]}
      />
    </div>
  );
}
