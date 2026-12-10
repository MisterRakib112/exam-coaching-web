import { ChevronDown } from "lucide-react";
import { Suspense } from "react";
import { OptionList } from "@/components/exam/option-list";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { MathText } from "@/components/ui/math-text";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatDate, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getMistakes, type Mistake } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function MistakesPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/practice`} label={t.nav.practice} />
      <PageTitle>{t.mistakes.title}</PageTitle>
      <p className="mt-1 text-sm">{t.mistakes.intro}</p>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <MistakeBook lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function MistakeBook({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const mistakes = await getMistakes(user.id);
  if (!mistakes.length) {
    return (
      <EmptyState
        className="mt-6"
        title={t.mistakes.empty}
        message={t.mistakes.emptyMessage}
        action={<ButtonLink href={`/${lang}/student/practice`}>{t.nav.practice}</ButtonLink>}
      />
    );
  }

  // Group by subject, keeping the most recent mistakes first.
  const groups = new Map<string, Mistake[]>();
  for (const m of mistakes) groups.set(m.subject.id, [...(groups.get(m.subject.id) ?? []), m]);

  return (
    <div className="mt-6">
      {[...groups.values()].map((items) => (
        <Section
          key={items[0].subject.id}
          title={
            <>
              {localize(items[0].subject.name, lang)}{" "}
              <span className="text-sm font-normal tabular-nums">
                ({fill(items.length === 1 ? t.mistakes.countOne : t.mistakes.count, { n: formatNumber(items.length, lang) })})
              </span>
            </>
          }
          action={
            <ButtonLink href={`/${lang}/student/practice/mistakes/${items[0].subject.id}`} variant="secondary">
              {t.actions.tryAgain}
            </ButtonLink>
          }
        >
          <ul className="border-t border-rule">
            {items.map((m) => (
              <li key={m.question.id} className="border-b border-rule">
                <details className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-start gap-3 px-2 py-3 [&::-webkit-details-marker]:hidden">
                    <span lang={m.question.language} className="min-w-0 flex-1">
                      <MathText text={m.question.stem} className="line-clamp-2 font-exam leading-snug" />
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <Badge tone={m.selectedOptionId ? "solid" : "neutral"}>
                        {m.selectedOptionId ? t.resultPage.wrong : t.resultPage.notAnswered}
                      </Badge>
                      <span className="text-xs tabular-nums">{formatDate(m.answeredAt, lang)}</span>
                    </span>
                    <ChevronDown aria-hidden className="mt-0.5 size-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
                  </summary>
                  <div lang={m.question.language} className="px-2 pb-4">
                    <OptionList
                      name={`mistake-${m.question.id}`}
                      options={m.question.options}
                      language={m.question.language}
                      value={m.selectedOptionId}
                      legend={t.examTake.options}
                      reveal={{ correctOptionId: m.question.correctOptionId }}
                      labels={{ right: t.resultPage.correctAnswer, wrong: t.resultPage.yourAnswer }}
                    />
                    <div className="mt-3 border-l-4 border-primary bg-white px-3 py-2">
                      <p className="text-sm font-semibold" lang={lang}>
                        {t.result.explanation}
                      </p>
                      <MathText as="p" text={m.question.explanation} className="mt-1 leading-relaxed" />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </div>
  );
}
