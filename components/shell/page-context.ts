import "server-only";

import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { getDictionary, hasLocale } from "@/i18n";

/** Language and labels for the current page (from the /bn or /en in the URL). */
export async function getPageContext() {
  const lang = await rootLang();
  if (!hasLocale(lang)) notFound();
  return { lang, t: getDictionary(lang) };
}
