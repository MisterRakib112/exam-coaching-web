/**
 * The app's only data source. Pages and Server Actions import from here,
 * never from mocks/ or lib/data/ directly.
 *
 * Today every function reads and writes the in-memory mock store
 * (lib/mock-db.ts, seeded from mocks/). Later each one becomes a real
 * backend call with the same signature. Server-only: Client Components
 * save through the Server Actions in lib/actions/, which call these.
 */
import "server-only";

export * from "./data/people";
export * from "./data/syllabus";
export * from "./data/exams";
export * from "./data/practice";
export * from "./data/classes";
export * from "./data/compare";
export * from "./data/leaderboard";
export * from "./data/notifications";
export * from "./data/teacher";
export * from "./data/admin";
