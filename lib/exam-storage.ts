/**
 * Where the exam screen keeps a student's answers in the browser
 * (localStorage), so a reload returns to the same place. Client-safe.
 */
export interface SavedExam {
  /** Real clock (ms) when the student first opened the exam on this device. */
  startedAt: number;
  /** question id → option id */
  answers: Record<string, string>;
  marked: string[];
  visited: string[];
  current: number;
}

export const examStorageKey = (userId: string, examId: string) => `exam:${userId}:${examId}`;

export function readSavedExam(key: string): SavedExam | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as SavedExam) : null;
  } catch {
    return null;
  }
}

export function writeSavedExam(key: string, value: SavedExam): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedExam(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Storage blocked: nothing to clear.
  }
}
