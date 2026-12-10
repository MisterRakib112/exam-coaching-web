import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { QuestionImport } from "@/components/teacher/question-import";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getSyllabusTree } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function ImportQuestionsPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/teacher/questions`} label={t.nav.questionBank} />
      <PageTitle>{t.importPage.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Importer lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Importer({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("teacher");
  const tree = await getSyllabusTree();
  const topics = tree.flatMap(({ subject, chapters }) =>
    chapters.flatMap(({ topics }) =>
      topics.map((topic) => [topic.id, `${localize(subject.name, lang)} · ${localize(topic.name, lang)}`] as [string, string]),
    ),
  );
  return (
    <QuestionImport
      lang={lang}
      topics={topics}
      t={t.importPage}
      labels={{
        download: t.actions.downloadTemplate,
        importRows: t.actions.importRows,
        importRowsOne: t.actions.importRowsOne,
        bank: t.nav.questionBank,
        chooseFile: t.common.chooseFile,
        noFile: t.common.noFile,
      }}
    />
  );
}
