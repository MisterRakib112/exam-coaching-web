import "server-only";

import type { AppNotification, ExamWithStatus, LocalizedText } from "@/types";
import { copy, db, withStatus } from "./shared";

export interface NotificationView {
  notification: AppNotification;
  exam?: ExamWithStatus;
  /** Live class topic and teacher. */
  liveClass?: { topic: LocalizedText; teacher: LocalizedText; startsAt: string };
  announcement?: { message: string; teacher: LocalizedText };
}

/** The student's notifications, newest first, with what each one points to. */
export async function getNotifications(userId: string): Promise<NotificationView[]> {
  return db.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((n) => {
      const view: NotificationView = { notification: copy(n) };
      const exam = n.examId && db.exams.find((e) => e.id === n.examId);
      if (exam) view.exam = withStatus(exam);
      const liveClass = n.classId && db.liveClasses.find((c) => c.id === n.classId);
      if (liveClass) {
        view.liveClass = {
          topic: copy(db.topics.find((t) => t.id === liveClass.topicId)!.name),
          teacher: copy(db.users.find((u) => u.id === liveClass.teacherId)!.name),
          startsAt: liveClass.startsAt,
        };
      }
      const announcement = n.announcementId && db.announcements.find((a) => a.id === n.announcementId);
      if (announcement) {
        view.announcement = {
          message: announcement.message,
          teacher: copy(db.users.find((u) => u.id === announcement.teacherId)!.name),
        };
      }
      return view;
    });
}

export async function getUnreadCount(userId: string): Promise<number> {
  return db.notifications.filter((n) => n.userId === userId && !n.read).length;
}

/** Mark one as read; returns where it should open (no /bn or /en prefix), or null. */
export async function markNotificationRead(userId: string, id: string): Promise<string | null> {
  const n = db.notifications.find((x) => x.id === id && x.userId === userId);
  if (!n) return null;
  n.read = true;
  return n.href;
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  for (const n of db.notifications) if (n.userId === userId) n.read = true;
}
