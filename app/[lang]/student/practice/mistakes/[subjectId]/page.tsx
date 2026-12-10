import { Suspense } from "react";
import { practiceLabels } from "@/components/practice/labels";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getMistakeSet, getSubject } from "@/lib/api";
import { requireUser } from "@/lib/auth";

type Params = PageProps<"/[lang]/student/practice/mistakes/[subjectId]">["params"];

export default async function RetryMistakesPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/practice/mistakes`} label={t.mistakes.title} />
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <RetryMistakes params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function RetryMistakes({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const [{ subjectId }, user] = await Promise.all([params, requireUser("student")]);
  const [subject, questions] = await Promise.all([getSubject(subjectId), getMistakeSet(user.id, subjectId)]);
  const bookUrl = `/${lang}/student/practice/mistakes`;

  return (
    <>
      <p className="text-sm">{t.mistakes.title}</p>
      <h1 className="text-2xl font-semibold">{subject ? localize(subject.name, lang) : t.mistakes.title}</h1>
      <p className="mt-1 text-sm">{t.practice.untimed}</p>
      {questions.length ? (
        <PracticeRunner
          lang={lang}
          questions={questions}
          mode="practice"
          labels={practiceLabels(t)}
          primary={{ label: t.actions.backToMistakes, href: bookUrl }}
        />
      ) : (
        <EmptyState
          className="mt-4"
          title={t.mistakes.subjectEmpty}
          message={t.mistakes.subjectEmptyMessage}
          action={<ButtonLink href={bookUrl}>{t.actions.backToMistakes}</ButtonLink>}
        />
      )}
    </>
  );
}
