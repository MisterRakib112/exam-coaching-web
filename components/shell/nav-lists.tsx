import Link from "next/link";
import { locales, type Locale } from "@/i18n/config";
import { cx } from "@/lib/cx";
import { isActive, type NavItem } from "./nav";
import { navIcons } from "./nav-icons";

/*
 * Plain (hook-free) navigation lists. The server renders these right away;
 * nav-active.tsx renders the same lists again with the current page
 * highlighted once the URL is known (Cache Components needs the URL read
 * inside <Suspense>).
 */

/** Student bottom tab bar: 5 tabs, icon + label, at least 56px tall. */
export function TabBarList({ label, items, pathname }: { label: string; items: NavItem[]; pathname?: string }) {
  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-2xl grid-cols-5">
        {items.map((item) => {
          const Icon = navIcons[item.icon];
          const active = pathname ? isActive(item, pathname) : false;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-2 border-transparent px-1 pt-1 text-xs aria-[current=page]:border-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary"
              >
                <Icon aria-hidden className="size-6" strokeWidth={active ? 2.25 : 1.75} />
                <span className="leading-tight">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Sidebar links as ruled rows. The current page gets a teal bar and bold text. */
export function SidebarList({ label, items, pathname }: { label: string; items: NavItem[]; pathname?: string }) {
  return (
    <nav aria-label={label}>
      <ul className="border-t border-rule">
        {items.map((item) => {
          const Icon = navIcons[item.icon];
          return (
            <li key={item.href} className="border-b border-rule">
              <Link
                href={item.href}
                aria-current={pathname && isActive(item, pathname) ? "page" : undefined}
                className="flex min-h-12 items-center gap-3 border-l-4 border-transparent px-4 aria-[current=page]:border-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary"
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** বাংলা | English. With `rest` ("student/exams") it keeps you on the same page. */
export function LanguageLinks({
  current,
  label,
  names,
  rest = "",
}: {
  current: Locale;
  label: string;
  names: Record<Locale, string>;
  rest?: string;
}) {
  return (
    <nav aria-label={label} className="flex">
      {locales.map((l) => (
        <Link
          key={l}
          href={rest ? `/${l}/${rest}` : `/${l}`}
          lang={l}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className={cx(
            "flex min-h-11 min-w-11 items-center justify-center px-2 text-sm text-primary underline-offset-4 hover:underline",
            "aria-[current=true]:font-semibold aria-[current=true]:text-ink aria-[current=true]:no-underline",
          )}
        >
          {names[l]}
        </Link>
      ))}
    </nav>
  );
}
