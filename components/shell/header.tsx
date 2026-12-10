import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary, Locale } from "@/i18n";
import { LanguageSwitch } from "./language-switch";

/** Top bar on every screen: [menu button] app name … [bell] বাংলা | English */
export function Header({
  lang,
  t,
  start,
  end,
}: {
  lang: Locale;
  t: Dictionary;
  /** Shown before the app name, e.g. the menu button on teacher/admin screens. */
  start?: ReactNode;
  /** Shown before the language switch, e.g. the student's notification bell. */
  end?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-paper">
      <div className="flex h-14 items-center gap-1 px-2 sm:px-4">
        {start}
        <Link
          href={`/${lang}`}
          className="flex min-h-11 items-center px-2 font-exam text-lg whitespace-nowrap"
        >
          {t.app.name}
        </Link>
        <div className="ml-auto flex items-center">
          {end}
          <LanguageSwitch current={lang} label={t.language.label} names={{ bn: t.language.bn, en: t.language.en }} />
        </div>
      </div>
    </header>
  );
}
