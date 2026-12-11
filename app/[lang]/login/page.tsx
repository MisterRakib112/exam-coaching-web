import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/shell/header";
import { RuledList, RuledRow } from "@/components/ui/ruled-list";
import { fill, formatDigits, getDictionary, hasLocale, localize } from "@/i18n";
import { getDemoAccounts } from "@/lib/api";
import { login } from "@/lib/auth-actions";
import { LoginForm } from "./login-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.auth.title} · ${t.app.name}` };
}

/** Static page. Logged-in visitors are sent to their home by proxy.ts. */
export default async function LoginPage({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const demo = await getDemoAccounts();

  return (
    <>
      <Header lang={lang} t={t} />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-sm flex-1 px-4 py-8">
        <h1 className="text-2xl font-semibold">{t.auth.title}</h1>
        <p className="mt-2">{t.auth.intro}</p>
        <LoginForm action={login.bind(null, lang)} labels={{ ...t.auth, logIn: t.actions.logIn }} />

        <section aria-labelledby="demo-title" className="mt-10">
          <h2 id="demo-title" className="font-semibold">
            {t.auth.demoTitle}
          </h2>
          <p className="mt-1 text-sm">
            {fill(t.auth.demoNote, { password: demo.password })}
          </p>
          <RuledList className="mt-3">
            {demo.users.map((user) => (
              <RuledRow key={user.id} innerClassName="justify-between">
                <span>
                  <span className="block text-sm font-semibold">{t.roles[user.role]}</span>
                  <span className="text-sm">{localize(user.name, lang)}</span>
                </span>
                <span className="tabular-nums">
                  {formatDigits(user.phone, lang)}
                </span>
              </RuledRow>
            ))}
          </RuledList>
        </section>
      </main>
    </>
  );
}
