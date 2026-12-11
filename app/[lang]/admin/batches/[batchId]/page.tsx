import { Suspense } from "react";
import { BatchMembers } from "@/components/admin/batch-members";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getBatchMembers, getBatches, getUsers } from "@/lib/api";
import { requireUser } from "@/lib/auth";

type Params = PageProps<"/[lang]/admin/batches/[batchId]">["params"];

export default async function BatchPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/admin/batches`} label={t.nav.batches} />
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Batch params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Batch({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const [{ batchId }] = await Promise.all([params, requireUser("admin")]);
  const [members, users, batches] = await Promise.all([getBatchMembers(batchId), getUsers(), getBatches()]);
  if (!members) {
    return (
      <EmptyState
        title={t.batchAdmin.notFound}
        message={t.batchAdmin.notFoundMessage}
        action={<ButtonLink href={`/${lang}/admin/batches`}>{t.nav.batches}</ButtonLink>}
      />
    );
  }
  const { batch } = members;
  const batchName = new Map(batches.map((b) => [b.id, localize(b.name, lang)]));

  return (
    <>
      <h1 className="text-2xl font-semibold">{localize(batch.name, lang)}</h1>
      <p className="mt-2 flex flex-wrap gap-1.5">
        <Badge>{batch.level}</Badge>
        <Badge>{batch.medium === "bn" ? t.profile.mediumBn : t.profile.mediumEn}</Badge>
        <Badge>{formatNumber(batch.year, lang, { useGrouping: false })}</Badge>
      </p>
      <h2 className="mt-6 sr-only">{t.batchAdmin.members}</h2>
      <div className="mt-6">
        <BatchMembers
          lang={lang}
          batchId={batch.id}
          initialStudents={members.students.map((s) => s.id)}
          initialTeachers={members.teachers.map((s) => s.id)}
          labels={{ ...t.batchAdmin, saveMembers: t.actions.saveMembers }}
          teachers={users
            .filter((u) => u.role === "teacher")
            .map((u) => ({ id: u.id, name: localize(u.name, lang), searchText: `${u.name.bn} ${u.name.en}` }))}
          students={users
            .filter((u) => u.role === "student")
            .sort((a, b) => (a.roll ?? "").localeCompare(b.roll ?? ""))
            .map((u) => ({
              id: u.id,
              name: localize(u.name, lang),
              searchText: `${u.name.bn} ${u.name.en}`,
              roll: u.roll,
              otherBatch: u.batchIds[0] && u.batchIds[0] !== batch.id ? batchName.get(u.batchIds[0]) : undefined,
              noBatch: u.batchIds.length === 0,
            }))}
        />
      </div>
    </>
  );
}
