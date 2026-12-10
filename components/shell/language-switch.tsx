import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import { LanguageSwitchActive } from "./nav-active";
import { LanguageLinks } from "./nav-lists";

/** বাংলা | English. Keeps you on the same page: /bn/student/exams ↔ /en/student/exams. */
export function LanguageSwitch(props: { current: Locale; label: string; names: Record<Locale, string> }) {
  return (
    <Suspense fallback={<LanguageLinks {...props} />}>
      <LanguageSwitchActive {...props} />
    </Suspense>
  );
}
