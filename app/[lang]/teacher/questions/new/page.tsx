import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { QuestionFormPage } from "@/components/teacher/question-form-page";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";

export default async function NewQuestionPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/teacher/questions`} label={t.nav.questionBank} />
      <PageTitle>{t.qform.newTitle}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <QuestionFormPage questionId={null} lang={lang} t={t} />
      </Suspense>
    </>
  );
}
