import "server-only";

import type { LiveClass, Recording, Topic, User } from "@/types";
import { copy, db, nowMs } from "./shared";

export interface LiveClassView {
  liveClass: LiveClass;
  topic: Topic;
  teacher: User;
  /** Running right now. */
  isLive: boolean;
  endsAt: string;
}

function view(liveClass: LiveClass): LiveClassView {
  const start = new Date(liveClass.startsAt).getTime();
  const end = start + liveClass.durationMinutes * 60_000;
  return {
    liveClass: copy(liveClass),
    topic: copy(db.topics.find((t) => t.id === liveClass.topicId)!),
    teacher: copy(db.users.find((u) => u.id === liveClass.teacherId)!),
    isLive: start <= nowMs() && nowMs() < end,
    endsAt: new Date(end).toISOString(),
  };
}

/** The class running now for a batch, if any. */
export async function getLiveClassNow(batchId: string): Promise<LiveClassView | null> {
  const running = db.liveClasses.map(view).find((v) => v.isLive && v.liveClass.batchId === batchId);
  return running ?? null;
}

/** Live and upcoming classes for a batch (or all batches), soonest first. */
export async function getUpcomingClasses(filter: { batchId?: string; teacherId?: string } = {}): Promise<LiveClassView[]> {
  return db.liveClasses
    .filter(
      (c) =>
        (!filter.batchId || c.batchId === filter.batchId) &&
        (!filter.teacherId || c.teacherId === filter.teacherId),
    )
    .map(view)
    .filter((v) => new Date(v.endsAt).getTime() > nowMs())
    .sort((a, b) => a.liveClass.startsAt.localeCompare(b.liveClass.startsAt));
}

export async function getRecordings(filter: { batchId?: string; teacherId?: string } = {}): Promise<Recording[]> {
  return copy(
    db.recordings
      .filter(
        (r) =>
          (!filter.batchId || r.batchId === filter.batchId) &&
          (!filter.teacherId || r.teacherId === filter.teacherId),
      )
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
  );
}
