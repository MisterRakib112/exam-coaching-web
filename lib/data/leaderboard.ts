import "server-only";

import type { User } from "@/types";
import { batchIdOf, copy, db, nowMs, percent } from "./shared";

export interface LeaderRow {
  user: User;
  /** This week: average %. Most improved: change in percentage points. */
  value: number;
  rank: number;
  isMe: boolean;
  isFriend: boolean;
  /** Hidden from other students by their own setting (never your own row). */
  nameHidden: boolean;
}

export interface WeeklyLeaderboard {
  thisWeek: LeaderRow[];
  improved: LeaderRow[];
  /** Window starts (ISO), for "since …" notes. */
  weekStart: string;
}

const WEEK = 7 * 86_400_000;

function rankRows(rows: Omit<LeaderRow, "rank">[]): LeaderRow[] {
  const sorted = [...rows].sort((a, b) => b.value - a.value || (a.user.roll ?? "").localeCompare(b.user.roll ?? ""));
  const out: LeaderRow[] = [];
  sorted.forEach((row, i) => {
    const rank = i > 0 && Math.abs(row.value - sorted[i - 1].value) < 1e-9 ? out[i - 1].rank : i + 1;
    out.push({ ...row, rank });
  });
  return out;
}

/**
 * This week = exams that started in the last 7 days; last week = the 7
 * days before. "This week" ranks by average percentage; "Most improved"
 * by this week's average minus last week's (students with exams in both).
 */
export async function getWeeklyLeaderboard(userId: string): Promise<WeeklyLeaderboard> {
  const batchId = batchIdOf(userId);
  const now = nowMs();
  const friendId = db.friendOf[userId];
  const students = db.users.filter((u) => u.role === "student" && u.batchIds.includes(batchId ?? ""));

  const averageIn = (studentId: string, from: number, to: number) => {
    const values = db.attempts
      .filter((a) => a.userId === studentId && a.submittedAt)
      .map((a) => ({ a, exam: db.exams.find((e) => e.id === a.examId)! }))
      .filter(({ exam }) => {
        const start = new Date(exam.startsAt).getTime();
        return exam.batchId === batchId && start >= from && start < to;
      })
      .map(({ a, exam }) => Math.max(0, percent(a.score, exam.totalMarks)));
    return values.length ? values.reduce((x, y) => x + y, 0) / values.length : null;
  };

  const base = (u: User) => ({
    user: copy(u),
    isMe: u.id === userId,
    isFriend: u.id === friendId,
    nameHidden: u.id !== userId && Boolean(db.settings[u.id]?.hideName),
  });

  const thisWeek: Omit<LeaderRow, "rank">[] = [];
  const improved: Omit<LeaderRow, "rank">[] = [];
  for (const u of students) {
    const current = averageIn(u.id, now - WEEK, now + 1);
    const previous = averageIn(u.id, now - 2 * WEEK, now - WEEK);
    if (current !== null) thisWeek.push({ ...base(u), value: current });
    if (current !== null && previous !== null) improved.push({ ...base(u), value: current - previous });
  }

  return {
    thisWeek: rankRows(thisWeek),
    improved: rankRows(improved),
    weekStart: new Date(now - WEEK).toISOString(),
  };
}
