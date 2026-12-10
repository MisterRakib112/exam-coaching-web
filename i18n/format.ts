// Safe to import from both Server and Client Components.
import type { LocalizedText } from "@/types";
import type { Locale } from "./config";

/** Pick the right language from a `{ bn, en }` value coming from api.ts. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

/**
 * Swap digits in an ID-like string (roll, phone) without treating it as a
 * number, so leading zeros stay: "01911000101" → "০১৯১১০০০১০১" on bn.
 */
export function formatDigits(value: string, locale: Locale): string {
  return locale === "bn"
    ? value.replace(/[0-9]/g, (d) => String.fromCharCode(0x09e6 + Number(d)))
    : value;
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
