import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { Suspense } from "react";
import { formatDigits, getDictionary, hasLocale, localize, type Dictionary } from "@/i18n";
import type { Role } from "@/types";
import { RequireRole } from "./require-role";

async function loadDictionary() {
  const lang = await rootLang();
  if (!hasLocale(lang)) notFound();
  return { lang, t: getDictionary(lang) };
}

function Loading({ t }: { t: Dictionary }) {
  return (
    <p role="status" className="mt-4 text-sm">
      {t.common.loading}
    </p>
  );
}

/** Temporary page for sections that are not built yet. */
export async function PlaceholderPage({
  role,
  title,
}: {
  role: Role;
  title: keyof Dictionary["nav"];
}) {
  const { t } = await loadDictionary();
  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav[title]}</h1>
      <Suspense fallback={<Loading t={t} />}>
        <RequireRole role={role}>
          <p className="mt-4">{t.common.comingSoon}</p>
        </RequireRole>
      </Suspense>
    </>
  );
}

/** Each role's Home for now: a welcome line. The real home screens come later. */
export async function RoleHomePage({ role }: { role: Role }) {
  const { lang, t } = await loadDictionary();
  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav.home}</h1>
      <Suspense fallback={<Loading t={t} />}>
        <RequireRole role={role}>
          {(user) => (
            <div className="mt-4 border-t border-rule">
              <p className="border-b border-rule py-3 text-lg">
                {t.common.welcome}, {localize(user.name, lang)}
              </p>
              <p className="border-b border-rule py-3">
                {t.roles[user.role]}
                {user.roll && (
                  <span className="tabular-nums">
                    {" · "}
                    {t.result.roll} {formatDigits(user.roll, lang)}
                  </span>
                )}
              </p>
              <p className="py-3 text-sm">{t.common.comingSoon}</p>
            </div>
          )}
        </RequireRole>
      </Suspense>
    </>
  );
}
