import Link from "next/link";
import { notFound } from "next/navigation";
import { formatNumber, getDictionary, hasLocale, locales, localize } from "@/i18n";
import { getCurrentUser, getExams, getMeritList, getWeakTopics } from "@/lib/api";

/**
 * Temporary home page: proves the foundation works (dictionary, both
 * fonts, colour tokens, tabular numbers, api.ts). Replace with the real
 * home screen in its own task.
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const t = getDictionary(lang);
  const me = await getCurrentUser();
  const [exams, merit, weak] = await Promise.all([
    getExams({ batchId: me.batchIds[0] }),
    getMeritList("e-phy-01"),
    getWeakTopics(me.id),
  ]);
  const num = (n: number) => formatNumber(n, lang, { maximumFractionDigits: 2 });
  const roll = (r?: string) => (r ? formatNumber(Number(r), lang, { useGrouping: false }) : "");
  const statusLabel = { live: t.exam.live, upcoming: t.exam.upcoming, finished: t.exam.finished };

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-exam text-2xl">{t.app.name}</h1>
          <p className="mt-1 text-sm">{t.app.tagline}</p>
        </div>
        <nav aria-label={t.language.label} className="flex shrink-0">
          {locales.map((l) => (
            <Link
              key={l}
              href={`/${l}`}
              aria-current={l === lang ? "page" : undefined}
              className="flex min-h-11 min-w-11 items-center justify-center px-2 text-sm text-primary underline-offset-4 hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:no-underline"
            >
              {t.language[l]}
            </Link>
          ))}
        </nav>
      </header>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.nav.exams}</h2>
        <ul className="mt-2 border-t border-rule">
          {exams.map((exam) => (
            <li key={exam.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-rule py-2">
              <span className="font-exam">{localize(exam.title, lang)}</span>
              <span className={`shrink-0 text-sm ${exam.status === "live" ? "font-semibold text-live" : ""}`}>
                {statusLabel[exam.status]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.result.meritList}</h2>
        <table className="mt-2 w-full border-t border-rule text-sm">
          <thead>
            <tr className="border-b border-rule text-left">
              <th scope="col" className="py-2 pr-2 font-medium">{t.result.rank}</th>
              <th scope="col" className="py-2 pr-2 font-medium">{t.result.roll}</th>
              <th scope="col" className="py-2 pr-2 font-medium">{t.result.name}</th>
              <th scope="col" className="py-2 text-right font-medium">{t.result.score}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {merit.map((row) => (
              <tr
                key={row.attempt.id}
                className={`border-b border-rule ${row.isMe ? "bg-you" : row.isFriend ? "bg-friend" : ""}`}
              >
                <td className="py-2 pr-2">{num(row.rank)}</td>
                <td className="py-2 pr-2">{roll(row.user.roll)}</td>
                <td className="py-2 pr-2">
                  {localize(row.user.name, lang)}
                  {row.isMe && <span className="ml-2 text-xs font-semibold">({t.result.you})</span>}
                  {row.isFriend && <span className="ml-2 text-xs font-semibold">({t.result.friend})</span>}
                </td>
                <td className="py-2 text-right">{num(row.attempt.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.result.weakTopics}</h2>
        <ul className="mt-2 border-t border-rule">
          {weak.map((s) => (
            <li key={s.topic.id} className="flex min-h-11 items-center justify-between border-b border-rule py-2">
              <span>{localize(s.topic.name, lang)}</span>
              <span className="tabular-nums text-sm">
                {num(s.correct)}/{num(s.total)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
