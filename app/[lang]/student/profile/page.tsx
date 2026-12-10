import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { Suspense } from "react";
import { LogoutButton } from "@/components/shell/logout-button";
import { RequireRole } from "@/components/shell/require-role";
import { formatDigits, getDictionary, hasLocale, localize, type Dictionary, type Locale } from "@/i18n";
import { getBatch } from "@/lib/api";
import type { User } from "@/types";

export default async function ProfilePage() {
  const lang = await rootLang();
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav.profile}</h1>
      <Suspense
        fallback={
          <p role="status" className="mt-4 text-sm">
            {t.common.loading}
          </p>
        }
      >
        <RequireRole role="student">{(user) => <ProfileDetails user={user} lang={lang} t={t} />}</RequireRole>
      </Suspense>
      <div className="mt-8">
        <LogoutButton lang={lang} label={t.actions.logOut} />
      </div>
    </>
  );
}

async function ProfileDetails({ user, lang, t }: { user: User; lang: Locale; t: Dictionary }) {
  const batch = user.batchIds[0] ? await getBatch(user.batchIds[0]) : null;
  const rows: [string, string][] = [
    [t.result.name, localize(user.name, lang)],
    ...(user.roll ? [[t.result.roll, formatDigits(user.roll, lang)] as [string, string]] : []),
    [t.auth.phone, formatDigits(user.phone, lang)],
    ...(batch ? [[t.common.batch, localize(batch.name, lang)] as [string, string]] : []),
  ];

  return (
    <dl className="mt-4 border-t border-rule">
      {rows.map(([label, value]) => (
        <div key={label} className="flex min-h-11 items-center justify-between gap-4 border-b border-rule py-2">
          <dt className="text-sm">{label}</dt>
          <dd className="text-right font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
