import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { ExamBuilder } from "@/components/teacher/exam-builder";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getNow, getQuestionBank, getSyllabusTree, getTeacherBatches } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function NewExamPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/teacher/exams`} label={t.nav.exams} />
      <PageTitle>{t.builder.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Builder lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Builder({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("teacher");
  const [batches, tree, bank, now] = await Promise.all([getTeacherBatches(user.id), getSyllabusTree(), getQuestionBank(), getNow()]);
  // Tomorrow at 10:00 Dhaka time, as "YYYY-MM-DDTHH:mm".
  const tomorrow = new Date(new Date(now).getTime() + 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

  return (
    <ExamBuilder
      lang={lang}
      defaultStart={`${tomorrow}T10:00`}
      batches={batches.map((b) => ({
        id: b.id,
        name: localize(b.name, lang),
        medium: b.medium,
        subjects: tree
          .filter(({ subject }) => b.subjectIds.includes(subject.id))
          .map(({ subject, chapters }) => ({
            id: subject.id,
            name: localize(subject.name, lang),
            chapters: chapters.map(({ chapter }) => ({
              id: chapter.id,
              name: `${formatNumber(chapter.order, lang)}. ${localize(chapter.name, lang)}`,
            })),
          })),
      }))}
      questions={bank.map(({ question: q, path }) => ({
        id: q.id,
        language: q.language,
        subjectId: path.subject.id,
        chapterId: path.chapter.id,
        topicName: localize(path.topic.name, lang),
        stem: q.stem,
        marks: q.marks,
      }))}
      labels={{
        ...t.builder,
        subject: t.practice.subject,
        chooseSubject: t.practice.chooseSubject,
        publish: t.actions.publishExam,
        mediumNames: { bn: t.profile.mediumBn, en: t.profile.mediumEn },
      }}
    />
  );
}
