import { Suspense } from "react";
import { SyllabusEditor } from "@/components/admin/syllabus-editor";
import { getPageContext } from "@/components/shell/page-context";
import { Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import type { Dictionary, Locale } from "@/i18n";
import { getSyllabusTree } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function SyllabusPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.syllabus}</PageTitle>
      <p className="mt-1 text-sm">{t.syllabusAdmin.intro}</p>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Tree lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Tree({ lang, t }: { lang: Locale; t: Dictionary }) {
  await requireUser("admin");
  const tree = await getSyllabusTree();
  return (
    <SyllabusEditor
      lang={lang}
      labels={{ ...t.syllabusAdmin, save: t.actions.save, cancel: t.actions.cancel }}
      subjects={tree.map(({ subject, chapters }) => ({
        id: subject.id,
        name: subject.name,
        level: subject.level,
        chapters: chapters.map(({ chapter, topics }) => ({
          id: chapter.id,
          order: chapter.order,
          name: chapter.name,
          topics: topics.map((topic) => ({ id: topic.id, name: topic.name })),
        })),
      }))}
    />
  );
}
