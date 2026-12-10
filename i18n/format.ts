// Safe to import from both Server and Client Components.
import type { LocalizedText } from "@/types";
import type { Locale } from "./config";

/** Pick the right language from a `{ bn, en }` value coming from api.ts. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

const numberLocales: Record<Locale, string> = { bn: "bn-BD", en: "en-US" };

/** Numbers in the reader's script: ৮৫ on Bangla pages, 85 on English ones. */
export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(numberLocales[locale], options).format(value);
}
