import { Badge } from "@/components/ui/badge";
import { MathText } from "@/components/ui/math-text";
import { fill, formatNumber, type Dictionary, type Locale } from "@/i18n";
import type { Question } from "@/types";
import { OptionList } from "./option-list";

/**
 * One answered question with the student's choice, the right answer and
 * the explanation. Used on the result page and the mistake book.
 */
export function QuestionReview({
  question,
  number,
  selectedOptionId,
  lang,
  t,
}: {
  question: Question;
  /** 1-based number shown in the heading. */
  number: number;
  selectedOptionId: string | null;
  lang: Locale;
  t: Dictionary;
}) {
  const isRight = selectedOptionId === question.correctOptionId;
  return (
    <article className="border-b border-rule py-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold tabular-nums">
          {fill(t.resultPage.questionN, { n: formatNumber(number, lang) })}
        </h3>
        {selectedOptionId === null ? (
          <Badge>{t.resultPage.notAnswered}</Badge>
        ) : isRight ? (
          <Badge tone="primary">{t.resultPage.right}</Badge>
        ) : (
          <Badge tone="solid">{t.resultPage.wrong}</Badge>
        )}
      </div>
      <div lang={question.language}>
        <MathText as="p" text={question.stem} className="mt-2 font-exam text-lg leading-relaxed" />
        <div className="mt-3">
          <OptionList
            name={`review-${question.id}`}
            options={question.options}
            language={question.language}
            value={selectedOptionId}
            legend={t.examTake.options}
            reveal={{ correctOptionId: question.correctOptionId }}
            labels={{ right: t.resultPage.correctAnswer, wrong: t.resultPage.yourAnswer }}
          />
        </div>
        <div className="mt-3 border-l-4 border-primary bg-white px-3 py-2">
          <p className="text-sm font-semibold" lang={lang}>
            {t.result.explanation}
          </p>
          <MathText as="p" text={question.explanation} className="mt-1 leading-relaxed" />
        </div>
      </div>
    </article>
  );
}
