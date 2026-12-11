import { Plus } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { PageTitle } from "@/components/ui/section";
import { fill, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getBatches, getUsers } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function BatchesPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>{t.nav.batches}</PageTitle>
        <ButtonLink href={`/${lang}/admin/batches/new`} variant="primary">
          <Plus aria-hidden className="size-5" />
          {t.actions.createBatch}
        </ButtonLink>
      </div>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Batches lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Batches({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("admin");
  const [batches, users] = await Promise.all([getBatches(), getUsers()]);
  const n = (v: number) => formatNumber(v, lang);
  if (!batches.length) return <EmptyState className="mt-6" title={t.batchAdmin.empty} message={t.batchAdmin.emptyMessage} />;
  return (
    <RuledList className="mt-6">
      {batches.map((b) => {
        const students = users.filter((u) => u.role === "student" && u.batchIds.includes(b.id)).length;
        const teachers = users.filter((u) => u.role === "teacher" && u.batchIds.includes(b.id)).length;
        return (
          <RuledRow key={b.id} href={`/${lang}/admin/batches/${b.id}`} innerClassName="flex-col items-stretch gap-1">
            <span className="font-semibold">{localize(b.name, lang)}</span>
            <span className="flex flex-wrap gap-1.5">
              <Badge>{b.level}</Badge>
              <Badge>{b.medium === "bn" ? t.profile.mediumBn : t.profile.mediumEn}</Badge>
              <Badge>{formatNumber(b.year, lang, { useGrouping: false })}</Badge>
            </span>
            <span className="text-sm tabular-nums">
              {fill(t.batchAdmin.counts, { students: n(students), teachers: n(teachers) })}
            </span>
          </RuledRow>
        );
      })}
    </RuledList>
  );
}
