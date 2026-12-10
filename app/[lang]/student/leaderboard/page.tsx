import { EyeOff } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { RankedTable, topAndAroundMe } from "@/components/student/ranked-table";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { Tabs } from "@/components/ui/tabs";
import { fill, formatNumber, formatPercent, localize, type Dictionary, type Locale } from "@/i18n";
import { getWeeklyLeaderboard, type LeaderRow } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function LeaderboardPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/student/results`} label={t.nav.results} />
      <PageTitle>{t.leaderboard.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Leaderboard lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Leaderboard({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const board = await getWeeklyLeaderboard(user.id);

  const table = (rows: LeaderRow[], format: (v: number) => string) =>
    topAndAroundMe(rows).map((r) =>
      r === "gap"
        ? r
        : {
            key: r.user.id,
            rank: r.rank,
            roll: r.nameHidden ? undefined : r.user.roll,
            name: (
              <span className="flex flex-wrap items-center gap-1.5">
                <span className={r.nameHidden ? "italic" : undefined}>
                  {r.nameHidden ? t.merit.hiddenName : localize(r.user.name, lang)}
                </span>
                {r.isMe && <Badge tone="solid">{t.result.you}</Badge>}
                {r.isFriend && <Badge>{t.result.friend}</Badge>}
              </span>
            ),
            value: format(r.value),
            isMe: r.isMe,
            isFriend: r.isFriend,
          },
    );

  const panel = (
    rows: LeaderRow[],
    note: string,
    empty: { title: string; message: string },
    format: (v: number) => string,
    valueLabel: string,
  ) => (
    <>
      <p className="mb-3 text-sm">{note}</p>
      {rows.length === 0 ? (
        <EmptyState title={empty.title} message={empty.message} />
      ) : (
        <>
          <RankedTable
            caption={`${t.leaderboard.title}: ${note}`}
            columns={{ rank: t.result.rank, roll: t.result.roll, name: t.result.name, value: valueLabel }}
            rows={table(rows, format)}
            gapLabel={t.merit.more}
            lang={lang}
          />
          {!rows.some((r) => r.isMe) && <p className="mt-3 text-sm">{t.leaderboard.notOnList}</p>}
        </>
      )}
    </>
  );

  const pointsFormat = (v: number) =>
    fill(t.leaderboard.points, {
      sign: v > 0 ? "+" : v < 0 ? "−" : "",
      n: formatNumber(Math.round(Math.abs(v)), lang),
    });

  return (
    <>
      <div className="mt-4">
        <Tabs
          label={t.leaderboard.title}
          tabs={[
            {
              id: "week",
              label: t.leaderboard.thisWeek,
              content: panel(
                board.thisWeek,
                t.leaderboard.thisWeekNote,
                { title: t.leaderboard.empty, message: t.leaderboard.emptyMessage },
                (v) => formatPercent(v, lang),
                t.leaderboard.average,
              ),
            },
            {
              id: "improved",
              label: t.leaderboard.improved,
              content: panel(
                board.improved,
                t.leaderboard.improvedNote,
                { title: t.leaderboard.improvedEmpty, message: t.leaderboard.improvedEmptyMessage },
                pointsFormat,
                t.leaderboard.change,
              ),
            },
          ]}
        />
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm">
        <EyeOff aria-hidden className="size-4 shrink-0" />
        <Link href={`/${lang}/student/profile#privacy`} className="text-primary underline underline-offset-4">
          {t.settings.hideName}
        </Link>
      </p>
    </>
  );
}
