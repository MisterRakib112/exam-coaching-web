import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading, ProgressBar } from "@/components/ui/feedback";
import { PageTitle, Section } from "@/components/ui/section";
import { formatPercent, localize, type Dictionary, type Locale } from "@/i18n";
import { getComparison } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cx } from "@/lib/cx";

export default async function ComparePage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/results`} label={t.nav.results} />
      <PageTitle>{t.compare.title}</PageTitle>
      <p className="mt-1 text-sm">{t.compare.intro}</p>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Compare lang={lang} t={t} />
      </Suspense>
    </>
  );
}

/** Swatch + name. Colour never carries identity alone: every bar and column is also named. */
function Key({ tone, label }: { tone: "you" | "friend" | "ink"; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className={cx(
          "size-4 shrink-0 outline outline-1 -outline-offset-1 outline-ink/40",
          tone === "you" && "bg-you",
          tone === "friend" &&
            "bg-friend bg-[repeating-linear-gradient(135deg,rgb(30_34_48/0.28)_0_1.5px,transparent_1.5px_6px)]",
          tone === "ink" && "bg-ink",
        )}
      />
      {label}
    </li>
  );
}

async function Compare({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const data = await getComparison(user.id);
  const pct = (v: number | null) => (v === null ? "—" : formatPercent(v, lang));
  const hasAny = data.subjects.some((s) => s.me !== null);

  if (!hasAny) {
    return (
      <EmptyState
        className="mt-6"
        title={t.compare.empty}
        message={t.compare.emptyMessage}
        action={<ButtonLink href={`/${lang}/student/exams`}>{t.nav.exams}</ButtonLink>}
      />
    );
  }

  const friendName = data.friend ? localize(data.friend.name, lang) : null;
  const series = [
    { key: "me" as const, tone: "you" as const, label: `${t.compare.you} (${localize(user.name, lang)})`, short: t.compare.you },
    ...(friendName
      ? [{ key: "friend" as const, tone: "friend" as const, label: `${t.result.friend}: ${friendName}`, short: friendName }]
      : []),
    { key: "batch" as const, tone: "ink" as const, label: t.compare.batchAverage, short: t.compare.batchAverage },
  ];

  return (
    <>
      <ul aria-label={t.compare.intro} className="mt-4 space-y-1 text-sm">
        {series.map((s) => (
          <Key key={s.key} tone={s.tone} label={s.label} />
        ))}
      </ul>
      {!friendName && <p className="mt-2 text-sm">{t.compare.noFriend}</p>}

      <Section title={t.compare.bySubject}>
        <p className="mb-2 text-sm">{t.compare.subjectNote}</p>
        <div className="border-t border-rule">
          {data.subjects.map((subject) => (
            <div key={subject.id} className="border-b border-rule py-3">
              <h3 className="font-semibold">{localize(subject.name, lang)}</h3>
              <dl className="mt-2 space-y-2">
                {series.map((s) => {
                  const value = subject[s.key];
                  return (
                    <div key={s.key} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-2 text-sm">
                      <dt className="truncate">{s.short}</dt>
                      <dd className="contents">
                        {value === null ? (
                          <span className="col-span-2 text-ink/70">{t.compare.notTaken}</span>
                        ) : (
                          <>
                            <ProgressBar value={value} label={`${s.short}: ${pct(value)}`} tone={s.tone} className="h-3" />
                            <span className="text-right font-semibold tabular-nums">{pct(value)}</span>
                          </>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section title={t.compare.byTopic}>
        <p className="mb-2 text-sm">{t.compare.topicNote}</p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-ink text-left">
              <th scope="col" className="py-2 pr-2 font-semibold">{t.compare.topic}</th>
              {series.map((s) => (
                <th key={s.key} scope="col" className="w-14 px-1 py-2 text-right font-semibold">
                  <span className="line-clamp-2">{s.short}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.topics.map((topic) => (
              <tr key={topic.id} className="border-b border-rule">
                <th scope="row" className="py-2 pr-2 text-left font-normal">
                  <span className="block">{localize(topic.name, lang)}</span>
                  <span className="text-xs text-ink/70">{localize(topic.subjectName, lang)}</span>
                </th>
                {series.map((s) => (
                  <td
                    key={s.key}
                    className={cx(
                      "px-1 py-2 text-right",
                      s.tone === "you" && "bg-you font-semibold",
                      s.tone === "friend" && "bg-friend",
                    )}
                  >
                    {pct(topic[s.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
    </>
  );
}
