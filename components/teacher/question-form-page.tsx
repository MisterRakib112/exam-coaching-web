import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getQuestion, getQuestionBank, getSyllabusTree, getTopicPath } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { QuestionForm, type QuestionFormValues } from "./question-form";

/** Loads what the add/edit question form needs. `questionId` null = new question. */
export async function QuestionFormPage({ questionId, lang, t }: { questionId: string | null; lang: Locale; t: Dictionary }) {
  await requireUser("teacher");
  const bankHref = `/${lang}/teacher/questions`;
  const [tree, bank, question] = await Promise.all([
    getSyllabusTree(),
    getQuestionBank(),
    questionId ? getQuestion(questionId) : null,
  ]);

  if (questionId && !question) {
    return (
      <EmptyState
        title={t.qform.notFound}
        message={t.qform.notFoundMessage}
        action={<ButtonLink href={bankHref}>{t.nav.questionBank}</ButtonLink>}
      />
    );
  }

  const path = question ? await getTopicPath(question.topicId) : null;
  const partner = question?.pairId ? bank.find((b) => b.question.pairId === question.pairId && b.question.id !== question.id) : undefined;
  const initial: QuestionFormValues = question
    ? {
        language: question.language,
        subjectId: path?.subject.id ?? "",
        chapterId: path?.chapter.id ?? "",
        topicId: question.topicId,
        stem: question.stem,
        options: question.options.map((o) => o.text),
        correctOptionId: question.correctOptionId,
        explanation: question.explanation,
        difficulty: question.difficulty,
        marks: question.marks,
        pairWithId: partner?.question.id ?? "",
      }
    : {
        language: "bn",
        subjectId: "",
        chapterId: "",
        topicId: "",
        stem: "",
        options: ["", "", "", ""],
        correctOptionId: "",
        explanation: "",
        difficulty: "medium",
        marks: 1,
        pairWithId: "",
      };

  return (
    <QuestionForm
      questionId={questionId}
      initial={initial}
      bankHref={bankHref}
      tree={tree.map(({ subject, chapters }) => ({
        id: subject.id,
        name: `${localize(subject.name, lang)} (${subject.level})`,
        chapters: chapters.map(({ chapter, topics }) => ({
          id: chapter.id,
          name: `${formatNumber(chapter.order, lang)}. ${localize(chapter.name, lang)}`,
          topics: topics.map((topic) => ({ id: topic.id, name: localize(topic.name, lang) })),
        })),
      }))}
      candidates={bank.map(({ question: q }) => ({
        id: q.id,
        language: q.language,
        topicId: q.topicId,
        stem: q.stem,
        pairedLanguages: q.pairId
          ? bank
              .filter((b) => b.question.pairId === q.pairId && b.question.id !== q.id && b.question.id !== questionId)
              .map((b) => b.question.language)
          : [],
      }))}
      labels={{
        ...t.qform,
        bank: t.bank,
        subject: t.practice.subject,
        chapter: t.practice.chapter,
        topic: t.practice.topic,
        chooseSubject: t.practice.chooseSubject,
        chooseChapter: t.practice.chooseChapter,
        chooseTopic: t.practice.chooseTopic,
        save: t.actions.saveQuestion,
        cancel: t.actions.cancel,
        options: t.examTake.options,
      }}
    />
  );
}
