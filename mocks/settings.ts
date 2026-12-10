import type { UserSettings } from "@/types";

/** Per-user settings. Anyone not listed uses the defaults. */
export const defaultSettings: UserSettings = { hideName: false };

export const settings: Record<string, UserSettings> = {
  // Shows the "hidden name" case on leaderboards.
  "u-s07": { hideName: true },
};
