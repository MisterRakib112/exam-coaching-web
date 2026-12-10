import { BookX, RotateCcw, Video } from "lucide-react";
import { Suspense } from "react";
import { TopicPicker } from "@/components/practice/topic-picker";
import { getPageContext } from "@/components/shell/page-context";
import { EmptyState, Loading, ProgressBar } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getMistakes, getSyllabusTree, getTopicPath, getWeakTopics } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function PracticePage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.practice}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <PracticeHome lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function PracticeHome({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const [weak, tree, mistakes] = await Promise.all([
    getWeakTopics(user.id),
    getSyllabusTree({ batchId: user.batchIds[0] }),
    getMistakes(user.id),
  ]);
  const paths = await Promise.all(weak.map((w) => getTopicPath(w.topic.id)));
  const n = (v: number) => formatNumber(v, lang);
  const base = `/${lang}/student`;

  return (
    <>
      {/* 1. Weak topics first. */}
      <Section title={t.practice.weakTitle} className="mt-6">
        {weak.length ? (
          <>
            <p className="mb-2 text-sm">{t.practice.weakIntro}</p>
            <RuledList>
              {weak.map((w, i) => {
                const score = fill(t.practice.accuracy, { correct: n(w.correct), total: n(w.total) });
                return (
                  <RuledRow key={w.topic.id} href={`${base}/practice/${w.topic.id}`} innerClassName="flex-col items-stretch gap-1.5">
                    <span className="flex items-baseline justify-between gap-3">
                      <span>
                        <span className="block font-semibold">{localize(w.topic.name, lang)}</span>
                        {paths[i] && <span className="text-sm">{localize(paths[i]!.subject.name, lang)}</span>}
                      </span>
                      <span className="shrink-0 text-sm tabular-nums">{score}</span>
                    </span>
                    <ProgressBar value={w.correct} max={w.total} label={`${localize(w.topic.name, lang)}: ${score}`} />
                  </RuledRow>
                );
              })}
            </RuledList>
          </>
        ) : (
          <EmptyState title={t.practice.weakEmpty} message={t.practice.weakEmptyMessage} />
        )}
      </Section>

      {/* 2. Any topic. */}
      <Section title={t.practice.pickTitle}>
        <TopicPicker
          lang={lang}
          subjects={tree.map(({ subject, chapters }) => ({
            id: subject.id,
            name: localize(subject.name, lang),
            chapters: chapters.map(({ chapter, topics }) => ({
              id: chapter.id,
              name: `${n(chapter.order)}. ${localize(chapter.name, lang)}`,
              topics: topics.map((topic) => ({ id: topic.id, name: localize(topic.name, lang) })),
            })),
          }))}
          labels={{
            subject: t.practice.subject,
            chapter: t.practice.chapter,
            topic: t.practice.topic,
            chooseSubject: t.practice.chooseSubject,
            chooseChapter: t.practice.chooseChapter,
            chooseTopic: t.practice.chooseTopic,
            start: t.actions.startPractice,
            pickFirst: t.practice.pickFirst,
          }}
        />
      </Section>

      {/* 3. Mistake book and daily review. */}
      <Section title={t.practice.more}>
        <RuledList>
          <RuledRow href={`${base}/practice/mistakes`}>
            <BookX aria-hidden className="size-6 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.mistakes.title}</span>
              <span className="text-sm">{t.practice.mistakesHint}</span>
            </span>
            <span className="shrink-0 text-sm tabular-nums">{fill(mistakes.length === 1 ? t.mistakes.countOne : t.mistakes.count, { n: n(mistakes.length) })}</span>
          </RuledRow>
          <RuledRow href={`${base}/classes`}>
            <Video aria-hidden className="size-6 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.classes.title}</span>
              <span className="text-sm">{t.classes.chapterHint}</span>
            </span>
          </RuledRow>
          <RuledRow href={`${base}/review`}>
            <RotateCcw aria-hidden className="size-6 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.review.title}</span>
              <span className="text-sm">{t.practice.reviewHint}</span>
            </span>
          </RuledRow>
        </RuledList>
      </Section>
    </>
  );
}
