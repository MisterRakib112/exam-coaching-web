import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { RankedTable, topAndAroundMe } from "@/components/student/ranked-table";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { fill, formatScore, localize, type Dictionary, type Locale } from "@/i18n";
import { getMeritList, getStudentExam } from "@/lib/api";
import { requireUser } from "@/lib/auth";

type Params = PageProps<"/[lang]/student/exams/[examId]/merit">["params"];

export default async function MeritPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <Suspense fallback={<Loading label={t.common.loading} />}>
      <Merit params={params} lang={lang} t={t} />
    </Suspense>
  );
}

async function Merit({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const [{ examId }, user] = await Promise.all([params, requireUser("student")]);
  const item = await getStudentExam(examId, user.id);
  const examUrl = `/${lang}/student/exams/${examId}`;
  if (!item) {
    return (
      <EmptyState
        title={t.examInfo.notFound}
        message={t.examInfo.notFoundMessage}
        action={<ButtonLink href={`/${lang}/student/exams`}>{t.nav.exams}</ButtonLink>}
      />
    );
  }

  const merit = await getMeritList(examId, user.id);
  const title = localize(item.exam.title, lang);
  const rows = topAndAroundMe(merit).map((r) =>
    r === "gap"
      ? r
      : {
          key: r.attempt.id,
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
          value: formatScore(r.attempt.score, item.exam.totalMarks, lang),
          isMe: r.isMe,
          isFriend: r.isFriend,
        },
  );

  return (
    <>
      <BackLink href={examUrl} label={t.actions.back} />
      <p className="text-sm">{t.merit.title}</p>
      <h1 className="font-exam text-2xl leading-snug">{title}</h1>
      <div className="mt-5">
        {merit.length === 0 ? (
          <EmptyState title={t.merit.empty} message={t.merit.emptyMessage} />
        ) : (
          <RankedTable
            caption={fill(t.merit.caption, { exam: title })}
            columns={{ rank: t.result.rank, roll: t.result.roll, name: t.result.name, value: t.exam.marks }}
            rows={rows}
            gapLabel={t.merit.more}
            lang={lang}
          />
        )}
      </div>
    </>
  );
}
