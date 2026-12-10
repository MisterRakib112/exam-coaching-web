import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { LogoutButton } from "@/components/shell/logout-button";
import { LanguageLinks } from "@/components/shell/nav-lists";
import { HideNameToggle } from "@/components/student/hide-name-toggle";
import { MasteryMeter } from "@/components/student/mastery-meter";
import { Loading } from "@/components/ui/feedback";
import { PageTitle, Section } from "@/components/ui/section";
import { fill, formatDigits, formatNumber, localize, type Dictionary, type Locale } from "@/i18n";
import { getBatch, getMasteryMap, getSettings, getStreak } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export default async function ProfilePage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.nav.profile}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Profile lang={lang} t={t} />
      </Suspense>
      <Section title={t.profile.account}>
        <LogoutButton lang={lang} label={t.actions.logOut} />
      </Section>
    </>
  );
}

async function Profile({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const [batch, streak, settings, mastery] = await Promise.all([
    user.batchIds[0] ? getBatch(user.batchIds[0]) : null,
    getStreak(user.id),
    getSettings(user.id),
    getMasteryMap(user.id),
  ]);
  const levels = {
    notStarted: t.profile.notStarted,
    weak: t.profile.weak,
    gettingThere: t.profile.gettingThere,
    strong: t.profile.strong,
  };

  const rows: [string, string][] = [
    [t.result.name, localize(user.name, lang)],
    ...(user.roll ? [[t.result.roll, formatDigits(user.roll, lang)] as [string, string]] : []),
    [t.auth.phone, formatDigits(user.phone, lang)],
    ...(batch
      ? ([
          [t.common.batch, localize(batch.name, lang)],
          [t.profile.medium, batch.medium === "bn" ? t.profile.mediumBn : t.profile.mediumEn],
        ] as [string, string][])
      : []),
    [t.home.streak, fill(streak.days === 1 ? t.home.streakDay : t.home.streakDays, { n: formatNumber(streak.days, lang) })],
  ];

  return (
    <>
      <Section title={t.profile.details} className="mt-6">
        <dl className="border-t border-rule">
          {rows.map(([label, value]) => (
            <div key={label} className="flex min-h-11 items-center justify-between gap-4 border-b border-rule py-2">
              <dt className="text-sm">{label}</dt>
              <dd className="text-right font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title={t.profile.mastery}>
        <p className="text-sm">{t.profile.masteryIntro}</p>
        <ul aria-label={t.profile.mastery} className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {(Object.keys(levels) as (keyof typeof levels)[]).map((level) => (
            <li key={level}>
              <MasteryMeter level={level} label={levels[level]} />
            </li>
          ))}
        </ul>
        {mastery.map(({ subject, topics }) => (
          <div key={subject.id} className="mt-4">
            <h3 className="font-semibold">{localize(subject.name, lang)}</h3>
            <ul className="mt-1 border-t border-rule">
              {topics.map(({ topic, level, correct, total }) => (
                <li key={topic.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-rule py-1.5">
                  <span className="min-w-0">{localize(topic.name, lang)}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {total > 0 && (
                      <span className="text-xs tabular-nums text-ink/70">
                        {formatNumber(correct, lang)}/{formatNumber(total, lang)}
                      </span>
                    )}
                    <MasteryMeter level={level} label={levels[level]} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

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

      <Section title={t.profile.language}>
        <p className="text-sm">{t.profile.languageHint}</p>
        <div className="mt-2 border-y border-rule py-1">
          <LanguageLinks
            current={lang}
            label={t.profile.language}
            names={{ bn: t.language.bn, en: t.language.en }}
            rest="student/profile"
          />
        </div>
      </Section>
    </>
  );
}
