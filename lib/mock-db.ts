import "server-only";

import * as seed from "@/mocks";
import type { UserSettings } from "@/types";

/*
 * MOCK STORE. One in-memory copy of the seed data in mocks/, kept on
 * globalThis so it survives hot reloads in `next dev`. Writes from
 * lib/api.ts (new questions, exams, attempts, practice answers, settings…)
 * change this copy, so they show up at once and last until the server
 * restarts. Only lib/api.ts may import this file.
 *
 * Pages read it at request time because every role page first reads the
 * login cookie (requireUser), which makes that part of the page dynamic.
 */
function createDb() {
  const clone = structuredClone;
  return {
    users: clone(seed.users),
    batches: clone(seed.batches),
    subjects: clone(seed.subjects),
    chapters: clone(seed.chapters),
    topics: clone(seed.topics),
    questions: clone(seed.questions),
    exams: clone(seed.exams),
    attempts: clone(seed.attempts),
    answers: clone(seed.answers),
    practiceAnswers: clone(seed.practiceAnswers),
    reviewDays: clone(seed.reviewDays),
    settings: clone(seed.settings) as Record<string, UserSettings>,
    notifications: clone(seed.notifications),
    liveClasses: clone(seed.liveClasses),
    recordings: clone(seed.recordings),
    announcements: clone(seed.announcements),
    friendOf: clone(seed.friendOf),
    defaultSettings: seed.defaultSettings,
    MOCK_NOW: seed.MOCK_NOW,
    DEMO_PASSWORD: seed.DEMO_PASSWORD,
  };
}

export type MockDb = ReturnType<typeof createDb>;

const holder = globalThis as unknown as { __examCoachingDb?: MockDb };

export const db: MockDb = (holder.__examCoachingDb ??= createDb());

let counter = 0;
/** New ids for created records: "q-new-lq3x2a-1". */
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}
