import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { localize, type Dictionary, type Locale } from "@/i18n";
import { getBatches, getDemoAccounts, getUser } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { PersonForm, type PersonValues } from "./person-form";

/** Loads the add/edit person form. `personId` null = new person. */
export async function PersonFormPage({ personId, lang, t }: { personId: string | null; lang: Locale; t: Dictionary }) {
  await requireUser("admin");
  const listHref = `/${lang}/admin/people`;
  const [batches, person, demo] = await Promise.all([getBatches(), personId ? getUser(personId) : null, getDemoAccounts()]);

  if (personId && (!person || person.role === "admin")) {
    return (
      <EmptyState
        title={t.people.notFound}
        message={t.people.notFoundMessage}
        action={<ButtonLink href={listHref}>{t.nav.people}</ButtonLink>}
      />
    );
  }

  const initial: PersonValues = person
    ? {
        role: person.role === "teacher" ? "teacher" : "student",
        nameBn: person.name.bn,
        nameEn: person.name.en,
        phone: person.phone,
        roll: person.roll ?? "",
        batchIds: person.batchIds,
      }
    : { role: "student", nameBn: "", nameEn: "", phone: "", roll: "", batchIds: [] };

  return (
    <PersonForm
      personId={personId}
      initial={initial}
      listHref={listHref}
      password={demo.password}
      batches={batches.map((b) => ({ id: b.id, name: localize(b.name, lang) }))}
      labels={{
        ...t.people,
        roleNames: { student: t.roles.student, teacher: t.roles.teacher },
        save: t.actions.save,
        cancel: t.actions.cancel,
      }}
    />
  );
}
