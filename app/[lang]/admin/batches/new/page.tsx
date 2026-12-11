import { Suspense } from "react";
import { BatchForm } from "@/components/admin/batch-form";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getNow, getSubjects } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function NewBatchPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/admin/batches`} label={t.nav.batches} />
      <PageTitle>{t.batchAdmin.newTitle}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Form lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Form({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("admin");
  const [subjects, now] = await Promise.all([getSubjects(), getNow()]);
  return (
    <BatchForm
      listHref={`/${lang}/admin/batches`}
      defaultYear={new Date(now).getFullYear() + 1}
      subjects={subjects.map((s) => ({ id: s.id, name: localize(s.name, lang), level: s.level }))}
      labels={{
        ...t.batchAdmin,
        create: t.actions.createBatch,
        cancel: t.actions.cancel,
        mediumNames: { bn: t.profile.mediumBn, en: t.profile.mediumEn },
      }}
    />
  );
}
