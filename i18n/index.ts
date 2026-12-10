import "server-only";

import type { Locale } from "./config";
import { bn } from "./dictionaries/bn";
import { en, type Dictionary } from "./dictionaries/en";

export * from "./config";
export * from "./format";
export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { bn, en };

/**
 * Server-only. Pass the strings a Client Component needs down as props;
 * client code can import `@/i18n/config` and `@/i18n/format` directly.
 */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
