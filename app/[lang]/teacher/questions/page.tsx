import { Plus, Upload } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { QuestionBankList } from "@/components/teacher/question-bank-list";
import { ButtonLink } from "@/components/ui/button";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getQuestionBank, getSyllabusTree } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function QuestionBankPage() {
  const { lang, t } = await getPageContext();
  const base = `/${lang}/teacher/questions`;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>{t.nav.questionBank}</PageTitle>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`${base}/import`} variant="secondary">
            <Upload aria-hidden className="size-5" />
            {t.actions.importQuestions}
          </ButtonLink>
          <ButtonLink href={`${base}/new`} variant="primary">
            <Plus aria-hidden className="size-5" />
            {t.actions.addQuestion}
          </ButtonLink>
        </div>
      </div>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Bank lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Bank({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("teacher");
  const [bank, tree] = await Promise.all([getQuestionBank(), getSyllabusTree()]);
  return (
    <QuestionBankList
      lang={lang}
      t={t.bank}
      items={bank.map(({ question: q, path }) => ({
        id: q.id,
        language: q.language,
        difficulty: q.difficulty,
        marks: q.marks,
        paired: Boolean(q.pairId),
        stem: q.stem,
        subjectId: path.subject.id,
        chapterId: path.chapter.id,
        topicId: path.topic.id,
        path: `${localize(path.subject.name, lang)} · ${localize(path.chapter.name, lang)} · ${localize(path.topic.name, lang)}`,
      }))}
      tree={tree.map(({ subject, chapters }) => ({
        id: subject.id,
        name: `${localize(subject.name, lang)} (${subject.level})`,
        chapters: chapters.map(({ chapter, topics }) => ({
          id: chapter.id,
          name: `${formatNumber(chapter.order, lang)}. ${localize(chapter.name, lang)}`,
          topics: topics.map((topic) => ({ id: topic.id, name: localize(topic.name, lang) })),
        })),
      }))}
    />
  );
}
