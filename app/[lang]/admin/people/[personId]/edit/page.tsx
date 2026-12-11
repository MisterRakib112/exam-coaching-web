import { Suspense } from "react";
import { PersonFormPage } from "@/components/admin/person-form-page";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import type { Dictionary, Locale } from "@/i18n";

type Params = PageProps<"/[lang]/admin/people/[personId]/edit">["params"];

export default async function EditPersonPage({ params }: { params: Params }) {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/admin/people`} label={t.nav.people} />
      <PageTitle>{t.people.editTitle}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <EditForm params={params} lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function EditForm({ params, lang, t }: { params: Params; lang: Locale; t: Dictionary }) {
  const { personId } = await params;
  return <PersonFormPage personId={personId} lang={lang} t={t} />;
}
