import { Suspense } from "react";
import { practiceLabels } from "@/components/practice/labels";
import { PracticeRunner } from "@/components/practice/practice-runner";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getPracticeSet, getTopicPath } from "@/lib/api";
import { requireUser } from "@/lib/auth";

type Params = PageProps<"/[lang]/student/practice/[topicId]">["params"];

export default async function PracticeTopicPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/practice`} label={t.nav.practice} />
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <PracticeTopic params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function PracticeTopic({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const [{ topicId }, user] = await Promise.all([params, requireUser("student")]);
  const path = await getTopicPath(topicId);
  const practiceUrl = `/${lang}/student/practice`;
  if (!path) {
    return (
      <EmptyState
        title={t.practice.topicNotFound}
        message={t.practice.topicNotFoundMessage}
        action={<ButtonLink href={practiceUrl}>{t.actions.backToPractice}</ButtonLink>}
      />
    );
  }

  const questions = await getPracticeSet(topicId, user.id);
  return (
    <>
      <p className="text-sm">
        {localize(path.subject.name, lang)} · {localize(path.chapter.name, lang)}
      </p>
      <h1 className="text-2xl font-semibold">{localize(path.topic.name, lang)}</h1>
      <p className="mt-1 text-sm">{t.practice.untimed}</p>
      {questions.length ? (
        <PracticeRunner
          lang={lang}
          questions={questions}
          mode="practice"
          labels={practiceLabels(t)}
          primary={{ label: t.actions.practiseAgain }}
          secondary={{ label: t.actions.backToPractice, href: practiceUrl }}
        />
      ) : (
        <EmptyState
          className="mt-4"
          title={t.practice.noQuestions}
          message={t.practice.noQuestionsMessage}
          action={<ButtonLink href={practiceUrl}>{t.actions.backToPractice}</ButtonLink>}
        />
      )}
    </>
  );
}
