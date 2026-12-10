import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { QuestionFormPage } from "@/components/teacher/question-form-page";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import type { Dictionary, Locale } from "@/i18n";

type Params = PageProps<"/[lang]/teacher/questions/[questionId]/edit">["params"];

export default async function EditQuestionPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/teacher/questions`} label={t.nav.questionBank} />
      <PageTitle>{t.qform.editTitle}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <EditForm params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function EditForm({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const { questionId } = await params;
  return <QuestionFormPage questionId={questionId} lang={lang} t={t} />;
}
