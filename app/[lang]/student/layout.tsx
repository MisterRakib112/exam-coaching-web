import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BellLink, NotificationBell } from "@/components/student/notification-bell";
import { Header } from "@/components/shell/header";
import { navItems } from "@/components/shell/nav";
import { TabBar } from "@/components/shell/tab-bar";
import { getDictionary, hasLocale } from "@/i18n";

/** Student shell: header on top, tab bar at the bottom. Static; pages check the user. */
export default async function StudentLayout({ children, params }: LayoutProps<"/[lang]/student">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <Header
        lang={lang}
        t={t}
        end={
          <Suspense fallback={<BellLink lang={lang} t={t} count={0} />}>
            <NotificationBell lang={lang} t={t} />
          </Suspense>
        }
      />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <TabBar label={t.nav.main} items={navItems("student", lang, t)} />
    </>
  );
}
