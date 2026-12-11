import { Megaphone } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { AnnouncementForm } from "@/components/teacher/announcement-form";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatDateTime, localize, textLang, type Dictionary, type Locale } from "@/i18n";
import { getAnnouncements, getTeacherBatches } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function AnnouncementsPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.announcements}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Announcements lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Announcements({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("teacher");
  const batches = await getTeacherBatches(user.id);
  const past = await getAnnouncements({ batchIds: batches.map((b) => b.id) });

  return (
    <>
      <Section title={t.announce.write} className="mt-6">
        <AnnouncementForm
          lang={lang}
          t={t.announce}
          sendLabel={t.actions.sendMessage}
          batches={batches.map((b) => ({ id: b.id, name: localize(b.name, lang) }))}
        />
      </Section>
      <Section title={t.announce.past}>
        {past.length === 0 ? (
          <EmptyState icon={<Megaphone className="size-8" />} title={t.announce.empty} message={t.announce.emptyMessage} />
        ) : (
          <ul className="border-t border-rule">
            {past.map((a) => (
              <li key={a.id} className="border-b border-rule py-3">
                <p className="text-sm font-semibold">{localize(a.batch.name, lang)}</p>
                <p className="mt-1 whitespace-pre-line" lang={textLang(a.message)}>
                  {a.message}
                </p>
                <p className="mt-1 text-xs tabular-nums text-ink/70">
                  {fill(t.announce.byOn, { teacher: localize(a.teacher.name, lang), date: formatDateTime(a.createdAt, lang) })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
