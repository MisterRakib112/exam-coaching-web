import { Bell, CalendarClock, ChartColumn, Flame, Megaphone, Video, type LucideIcon } from "lucide-react";
import { Suspense } from "react";
import { getPageContext } from "@/components/shell/page-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Loading } from "@/components/ui/feedback";
import { PageTitle } from "@/components/ui/section";
import { fill, formatDateTime, formatNumber, formatRelative, localize, textLang, type Dictionary, type Locale } from "@/i18n";
import { markAllRead, openNotification } from "@/lib/actions/notifications";
import { getNotifications, getNow, getStreak, type NotificationView } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cx } from "@/lib/cx";
import type { NotificationKind } from "@/types";

const ICONS: Record<NotificationKind, LucideIcon> = {
  examReminder: CalendarClock,
  resultOut: ChartColumn,
  liveClass: Video,
  streak: Flame,
  announcement: Megaphone,
};

export default async function NotificationsPage() {
  const { lang, t } = await getPageContext();
  return (
    <>
      <PageTitle>{t.notifications.title}</PageTitle>
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <Notifications lang={lang} t={t} />
      </Suspense>
    </>
  );
}

async function Notifications({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await requireUser("student");
  const [items, now, streak] = await Promise.all([getNotifications(user.id), getNow(), getStreak(user.id)]);
  const unread = items.filter((i) => !i.notification.read).length;

  if (!items.length) {
    return <EmptyState className="mt-6" icon={<Bell className="size-8" />} title={t.notifications.empty} message={t.notifications.emptyMessage} />;
  }

  const text = ({ notification: n, exam, liveClass, announcement }: NotificationView): [string, string] => {
    const examTitle = exam ? localize(exam.title, lang) : "";
    switch (n.kind) {
      case "examReminder":
        return [
          t.notifications.examReminder,
          !exam
            ? ""
            : exam.status === "live"
              ? fill(t.notifications.examLiveNow, { exam: examTitle })
              : exam.status === "upcoming"
                ? fill(t.notifications.examStarts, { exam: examTitle, when: formatRelative(exam.startsAt, now, lang) })
                : fill(t.notifications.examOver, { exam: examTitle }),
        ];
      case "resultOut":
        return [t.notifications.resultOut, fill(t.notifications.resultBody, { exam: examTitle })];
      case "liveClass":
        return [
          t.notifications.liveClass,
          liveClass
            ? fill(t.notifications.liveClassBody, { topic: localize(liveClass.topic, lang), teacher: localize(liveClass.teacher, lang) })
            : "",
        ];
      case "streak":
        return [
          t.notifications.streak,
          streak.doneToday
            ? t.notifications.streakKept
            : fill(t.notifications.streakBody, { n: formatNumber(streak.days, lang) }),
        ];
      case "announcement":
        return [
          fill(t.notifications.announcement, { teacher: announcement ? localize(announcement.teacher, lang) : "" }),
          announcement?.message ?? "",
        ];
    }
  };

  return (
    <>
      {unread > 0 && (
        <form action={markAllRead.bind(null, lang)} className="mt-3 flex justify-end">
          <Button type="submit" variant="ghost">
            {t.notifications.markAllRead}
          </Button>
        </form>
      )}
      <ul className="mt-2 border-t border-rule">
        {items.map((item) => {
          const { notification: n } = item;
          const [title, body] = text(item);
          const Icon = ICONS[n.kind];
          return (
            <li key={n.id} className={cx("border-b border-rule", !n.read && "bg-white")}>
              <form action={openNotification.bind(null, lang, n.id)}>
                <button
                  type="submit"
                  className="flex min-h-14 w-full items-start gap-3 px-2 py-3 text-left hover:bg-ink/5"
                >
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={cx(!n.read && "font-semibold")}>{title}</span>
                      {!n.read && <Badge tone="solid">{t.notifications.new}</Badge>}
                    </span>
                    {body && (
                      <span className="mt-0.5 block text-sm" lang={n.kind === "announcement" ? textLang(body) : lang}>
                        {body}
                      </span>
                    )}
                    <span className="mt-1 block text-xs tabular-nums text-ink/70">{formatDateTime(n.createdAt, lang)}</span>
                  </span>
                  {!n.read && <span aria-hidden className="mt-2 size-2.5 shrink-0 rounded-full bg-primary" />}
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}
