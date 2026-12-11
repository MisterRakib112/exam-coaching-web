// Safe to import from both Server and Client Components.
import type { LocalizedText } from "@/types";
import type { Locale } from "./config";

/** "bn" if the text has Bangla letters, else "en" — for lang="" on text typed by teachers. */
export function textLang(text: string): Locale {
  return /[\u0980-\u09FF]/.test(text) ? "bn" : "en";
}

/** Pick the right language from a `{ bn, en }` value coming from api.ts. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

/**
 * Fill `{name}` placeholders: fill("Starts in {n} days", { n: "৩" }).
 * Format numbers before passing them in.
 */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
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
const dateLocales: Record<Locale, string> = { bn: "bn-BD", en: "en-GB" };
const TIME_ZONE = "Asia/Dhaka";

/** "11 Dec 2026" / "১১ ডিসে, ২০২৬". Always Dhaka time. */
export function formatDate(iso: string, locale: Locale, options: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat(dateLocales[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
    ...options,
  }).format(new Date(iso));
}

/** "10:30 am" / "১০:৩০" (24-hour in Bangla, so no Latin "AM"). Always Dhaka time. */
export function formatTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(dateLocales[locale], {
    hour: "numeric",
    minute: "2-digit",
    hour12: locale === "en",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** "Fri 11 Dec, 10:30 am". */
export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(dateLocales[locale], {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: locale === "en",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/**
 * A rank for "{rank} of {count}" templates: plain "3" in English, the
 * Bangla ordinal "৩য়" in Bangla (১ম ২য় ৩য় ৪র্থ ৫ম ৬ষ্ঠ … ১০ম, then ১১তম).
 */
export function formatRank(rank: number, locale: Locale): string {
  if (locale === "en") return formatNumber(rank, locale);
  const special: Record<number, string> = { 1: "ম", 2: "য়", 3: "য়", 4: "র্থ", 5: "ম", 6: "ষ্ঠ", 7: "ম", 8: "ম", 9: "ম", 10: "ম" };
  return formatNumber(rank, locale) + (special[rank] ?? "তম");
}

/** "in 7 days" / "৭ দিনের মধ্যে", from `fromIso` (the mock "now"). */
export function formatRelative(targetIso: string, fromIso: string, locale: Locale): string {
  const diffMin = (new Date(targetIso).getTime() - new Date(fromIso).getTime()) / 60_000;
  const rtf = new Intl.RelativeTimeFormat(numberLocales[locale], { numeric: "auto" });
  const abs = Math.abs(diffMin);
  if (abs < 60) return rtf.format(Math.round(diffMin), "minute");
  if (abs < 60 * 24) return rtf.format(Math.round(diffMin / 60), "hour");
  return rtf.format(Math.round(diffMin / (60 * 24)), "day");
}

/** Timer style "09:05" (or "1:02:03"), digits in the reader's script. */
export function formatClock(totalSec: number, locale: Locale): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const two = (n: number) => String(n).padStart(2, "0");
  return formatDigits(h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`, locale);
}

/** "12 min 30 s" / "১২ মিনিট ৩০ সেকেন্ড". */
export function formatDuration(totalSec: number, locale: Locale): string {
  const sec = Math.max(0, Math.round(totalSec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const unit = locale === "bn" ? { m: "মিনিট", s: "সেকেন্ড" } : { m: "min", s: "s" };
  const n = (v: number) => formatNumber(v, locale);
  if (m === 0) return `${n(s)} ${unit.s}`;
  return s === 0 ? `${n(m)} ${unit.m}` : `${n(m)} ${unit.m} ${n(s)} ${unit.s}`;
}

/** Option labels for a question's own language: ক খ গ ঘ or A B C D. */
export function optionLabel(index: number, language: Locale): string {
  return (language === "bn" ? ["ক", "খ", "গ", "ঘ", "ঙ"] : ["A", "B", "C", "D", "E"])[index] ?? String(index + 1);
}

/** "8 / 10", score with up to 2 decimals. */
export function formatScore(score: number, total: number, locale: Locale): string {
  const n = (v: number) => formatNumber(v, locale, { maximumFractionDigits: 2 });
  return `${n(score)} / ${n(total)}`;
}

/** "75%" / "৭৫%". */
export function formatPercent(value: number, locale: Locale): string {
  return `${formatNumber(Math.round(value), locale)}%`;
}

/** Numbers in the reader's script: ৮৫ on Bangla pages, 85 on English ones. */
export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(numberLocales[locale], options).format(value);
}
