import { Suspense } from "react";
import { PersonFormPage } from "@/components/admin/person-form-page";
import { getPageContext } from "@/components/shell/page-context";
import { BackLink } from "@/components/ui/back-link";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";

export default async function NewPersonPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <BackLink href={`/${lang}/admin/people`} label={t.nav.people} />
      <PageTitle>{t.people.newTitle}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <PersonFormPage personId={null} lang={lang} t={t} />
      </Suspense>
    </>
  );
}
