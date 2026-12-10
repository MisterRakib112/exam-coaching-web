"use client";

import { useParams } from "next/navigation";
import { defaultLocale, hasLocale, type Locale } from "./config";
import { bn } from "./dictionaries/bn";
import { en, type Dictionary } from "./dictionaries/en";

/**
 * For the few Client Components that cannot get strings as props
 * (error boundaries). Everything else should receive labels from a
 * Server Component.
 */
export function useLocaleDictionary(): { lang: Locale; t: Dictionary } {
  const params = useParams<{ lang?: string }>();
  const lang = params?.lang && hasLocale(params.lang) ? params.lang : defaultLocale;
  return { lang, t: lang === "bn" ? bn : en };
}
