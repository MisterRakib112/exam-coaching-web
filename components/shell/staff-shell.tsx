import { Suspense, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/i18n";
import { localize } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import type { Role } from "@/types";
import { Header } from "./header";
import { LogoutButton } from "./logout-button";
import { MobileDrawer } from "./mobile-drawer";
import { navItems } from "./nav";
import { SidebarNav } from "./sidebar-nav";

/** Name and role at the top of the sidebar. Reads the cookie, so it streams in. */
async function UserCard({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <>
      <p className="font-semibold">{localize(user.name, lang)}</p>
      <p className="text-sm">{t.roles[user.role]}</p>
    </>
  );
}

function SidebarContent({ lang, t, role }: { lang: Locale; t: Dictionary; role: Role }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="min-h-16 px-4 py-3">
        <Suspense fallback={<p className="text-sm">{t.roles[role]}</p>}>
          <UserCard lang={lang} t={t} />
        </Suspense>
      </div>
      <SidebarNav label={t.nav.main} items={navItems(role, lang, t)} />
      <div className="mt-auto p-4">
        <LogoutButton lang={lang} label={t.actions.logOut} />
      </div>
    </div>
  );
}

/**
 * Teacher and admin shell. From 768px a fixed sidebar on the left; below
 * that the same sidebar opens from the header's menu button.
 */
export function StaffShell({
  lang,
  t,
  role,
  children,
}: {
  lang: Locale;
  t: Dictionary;
  role: Exclude<Role, "student">;
  children: ReactNode;
}) {
  const sidebar = <SidebarContent lang={lang} t={t} role={role} />;

  return (
    <div className="flex flex-1">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-rule md:block">
        {sidebar}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          lang={lang}
          t={t}
          start={
            <MobileDrawer openLabel={t.nav.openMenu} closeLabel={t.nav.closeMenu} title={t.nav.main}>
              {sidebar}
            </MobileDrawer>
          }
        />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">{children}</main>
      </div>
    </div>
  );
}
