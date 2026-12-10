import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ExamRunnerLoader } from "@/components/exam/exam-runner-loader";
import { getPageContext } from "@/components/shell/page-context";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getExamQuestions, getStudentExam } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function TakeExamPage({ params }: PageProps<"/[lang]/student/exams/[examId]/take">) {
  const { lang, t } = await getPageContext();
  return (
    <Suspense fallback={<Loading label={t.examTake.loadingExam} />}>
      <TakeExam params={params} lang={lang} t={t} />
    </Suspense>
  );
}

async function TakeExam({
  params,
  lang,
  t,
}: {
  params: PageProps<"/[lang]/student/exams/[examId]/take">["params"];
  lang: Locale;
  t: Dictionary;
}) {
  const [{ examId }, user] = await Promise.all([params, requireUser("student")]);
  const item = await getStudentExam(examId, user.id);
  const examUrl = `/${lang}/student/exams/${examId}`;

  if (item?.attemptState === "submitted") redirect(`${examUrl}/result`);
  if (!item || item.exam.status !== "live") {
    return (
      <EmptyState
        title={t.examTake.notOpen}
        message={t.examTake.notOpenMessage}
        action={<ButtonLink href={item ? examUrl : `/${lang}/student/exams`}>{t.actions.back}</ButtonLink>}
      />
    );
  }

  const questions = await getExamQuestions(examId, user.id);
  return (
    <>
      <h1 className="sr-only">{localize(item.exam.title, lang)}</h1>
      <ExamRunnerLoader
        loadingLabel={t.examTake.loadingExam}
        lang={lang}
        userId={user.id}
        examId={examId}
        durationSec={item.exam.durationMinutes * 60}
        questions={questions}
        labels={{
          ...t.examTake,
          previous: t.actions.previous,
          next: t.actions.next,
          submit: t.actions.submit,
          keepGoing: t.actions.keepGoing,
          close: t.common.close,
        }}
      />
    </>
  );
}
