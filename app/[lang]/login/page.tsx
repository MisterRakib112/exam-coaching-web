import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/shell/header";
import { getDictionary, hasLocale } from "@/i18n";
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

  return (
    <>
      <Header lang={lang} t={t} />
      <main className="mx-auto w-full max-w-sm flex-1 px-4 py-8">
        <h1 className="text-2xl font-semibold">{t.auth.title}</h1>
        <p className="mt-2">{t.auth.intro}</p>
        <LoginForm action={login.bind(null, lang)} labels={{ ...t.auth, logIn: t.actions.logIn }} />
      </main>
    </>
  );
}
