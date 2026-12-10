import type { AppNotification } from "@/types";
import { users } from "./users";

/*
 * The same set of notifications for every SSC 2027 student, and a short
 * set for HSC students. Text is built from `kind` + the linked item, in
 * the reader's language, so only ids are stored here.
 */
type Template = Omit<AppNotification, "id" | "userId">;

const ssc: Template[] = [
  { kind: "liveClass", classId: "lc-1", href: "/student/classes", createdAt: "2026-12-11T10:15:00+06:00", read: false },
  { kind: "examReminder", examId: "e-chem-01", href: "/student/exams/e-chem-01", createdAt: "2026-12-11T10:00:00+06:00", read: false },
  { kind: "streak", href: "/student/review", createdAt: "2026-12-11T08:00:00+06:00", read: false },
  { kind: "announcement", announcementId: "an-2", href: "/student/notifications", createdAt: "2026-12-11T08:00:00+06:00", read: true },
  { kind: "announcement", announcementId: "an-1", href: "/student/notifications", createdAt: "2026-12-10T18:00:00+06:00", read: true },
  { kind: "resultOut", examId: "e-hm-01", href: "/student/exams/e-hm-01/result", createdAt: "2026-12-08T17:00:00+06:00", read: true },
  { kind: "resultOut", examId: "e-phy-01", href: "/student/exams/e-phy-01/result", createdAt: "2026-12-06T11:00:00+06:00", read: true },
  { kind: "examReminder", examId: "e-phy-02", href: "/student/exams/e-phy-02", createdAt: "2026-12-04T09:00:00+06:00", read: true },
];

const hsc: Template[] = [
  { kind: "announcement", announcementId: "an-3", href: "/student/notifications", createdAt: "2026-12-09T17:00:00+06:00", read: false },
];

export const notifications: AppNotification[] = users
  .filter((u) => u.role === "student")
  .flatMap((u) =>
    (u.batchIds.includes("b-ssc-2027") ? ssc : hsc).map((n, i) => ({
      ...n,
      id: `n-${u.id}-${i + 1}`,
      userId: u.id,
    })),
  );
