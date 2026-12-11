import { Plus } from "lucide-react";
import { Suspense } from "react";
import { PeopleList } from "@/components/admin/people-list";
import { getPageContext } from "@/components/shell/page-context";
import { ButtonLink } from "@/components/ui/button";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getBatches, getUsers } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function PeoplePage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>{t.nav.people}</PageTitle>
        <ButtonLink href={`/${lang}/admin/people/new`} variant="primary">
          <Plus aria-hidden className="size-5" />
          {t.actions.addPerson}
        </ButtonLink>
      </div>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <People lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function People({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("admin");
  const [users, batches] = await Promise.all([getUsers(), getBatches()]);
  const batchName = new Map(batches.map((b) => [b.id, localize(b.name, lang)]));
  return (
    <PeopleList
      lang={lang}
      t={t.people}
      people={users
        .filter((u) => u.role === "student" || u.role === "teacher")
        .sort((a, b) => (a.roll ?? a.id).localeCompare(b.roll ?? b.id))
        .map((u) => ({
          id: u.id,
          role: u.role as "student" | "teacher",
          name: localize(u.name, lang),
          searchText: `${u.name.bn} ${u.name.en}`,
          roll: u.roll,
          phone: u.phone,
          batches: u.batchIds.map((id) => batchName.get(id)).filter(Boolean).join(", "),
        }))}
    />
  );
}
