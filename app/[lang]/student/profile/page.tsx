import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { Suspense } from "react";
import { LogoutButton } from "@/components/shell/logout-button";
import { RequireRole } from "@/components/shell/require-role";
import { Loading } from "@/components/ui/feedback";
import { HideNameToggle } from "@/components/student/hide-name-toggle";
import { fill, formatDigits, formatNumber, getDictionary, hasLocale, localize, type Dictionary, type Locale } from "@/i18n";
import { getBatch, getSettings, getStreak } from "@/lib/api";
import type { User } from "@/types";

export default async function ProfilePage() {
  const lang = await rootLang();
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav.profile}</h1>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <RequireRole role="student">{(user) => <ProfileDetails user={user} lang={lang} t={t} />}</RequireRole>
      </Suspense>
      <div className="mt-8">
        <LogoutButton lang={lang} label={t.actions.logOut} />
      </div>
    </>
  );
}

async function ProfileDetails({ user, lang, t }: { user: User; lang: Locale; t: Dictionary }) {
  const [batch, streak, settings] = await Promise.all([
    user.batchIds[0] ? getBatch(user.batchIds[0]) : null,
    getStreak(user.id),
    getSettings(user.id),
  ]);
  const rows: [string, string][] = [
    [t.result.name, localize(user.name, lang)],
    ...(user.roll ? [[t.result.roll, formatDigits(user.roll, lang)] as [string, string]] : []),
    [t.auth.phone, formatDigits(user.phone, lang)],
    ...(batch ? [[t.common.batch, localize(batch.name, lang)] as [string, string]] : []),
    [t.home.streak, fill(streak.days === 1 ? t.home.streakDay : t.home.streakDays, { n: formatNumber(streak.days, lang) })],
  ];

  return (
    <>
    <dl className="mt-4 border-t border-rule">
      {rows.map(([label, value]) => (
        <div key={label} className="flex min-h-11 items-center justify-between gap-4 border-b border-rule py-2">
          <dt className="text-sm">{label}</dt>
          <dd className="text-right font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
    <section id="privacy" aria-labelledby="privacy-title" className="mt-8 scroll-mt-20">
      <h2 id="privacy-title" className="text-lg font-semibold">
        {t.leaderboard.privacyTitle}
      </h2>
      <div className="mt-2 border-y border-rule py-2">
        <HideNameToggle
          initial={settings.hideName}
          label={t.settings.hideName}
          hint={t.settings.hideNameHint}
          savedLabel={t.settings.saved}
          failedLabel={t.settings.saveFailed}
        />
      </div>
    </section>
    </>
  );
}
