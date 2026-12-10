"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";

/** বাংলা | English. Keeps you on the same page: /bn/student/exams ↔ /en/student/exams. */
export function LanguageSwitch({
  current,
  label,
  names,
}: {
  current: Locale;
  label: string;
  names: Record<Locale, string>;
}) {
  const pathname = usePathname();
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <nav aria-label={label} className="flex">
      {locales.map((l) => (
        <Link
          key={l}
          href={rest ? `/${l}/${rest}` : `/${l}`}
          lang={l}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className="flex min-h-11 min-w-11 items-center justify-center px-2 text-sm text-primary underline-offset-4 hover:underline aria-[current=true]:font-semibold aria-[current=true]:text-ink aria-[current=true]:no-underline"
        >
          {names[l]}
        </Link>
      ))}
    </nav>
  );
}
