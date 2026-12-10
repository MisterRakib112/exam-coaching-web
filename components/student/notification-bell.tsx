import { Bell } from "lucide-react";
import Link from "next/link";
import { fill, formatNumber, type Dictionary, type Locale } from "@/i18n";
import { getUnreadCount } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

/** Bell in the student header. The unread count is ink, not red (red means "live"). */
export function BellLink({ lang, t, count }: { lang: Locale; t: Dictionary; count: number }) {
  return (
    <Link
      href={`/${lang}/student/notifications`}
      aria-label={count > 0 ? fill(t.notifications.bellUnread, { n: formatNumber(count, lang) }) : t.notifications.bell}
      className="relative flex min-h-11 min-w-11 items-center justify-center text-primary"
    >
      <Bell aria-hidden className="size-6" />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute top-1 right-0.5 min-w-5 rounded-full bg-ink px-1 text-center text-[11px] leading-5 font-semibold text-white tabular-nums"
        >
          {formatNumber(Math.min(count, 99), lang)}
        </span>
      )}
    </Link>
  );
}

/** Reads the cookie, so the layout wraps it in <Suspense> with a plain bell as fallback. */
export async function NotificationBell({ lang, t }: { lang: Locale; t: Dictionary }) {
  const user = await getCurrentUser();
  const count = user?.role === "student" ? await getUnreadCount(user.id) : 0;
  return <BellLink lang={lang} t={t} count={count} />;
}
