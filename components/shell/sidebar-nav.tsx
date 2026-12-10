"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, type NavItem } from "./nav";
import { navIcons } from "./nav-icons";

/** Sidebar links as ruled rows. The current page gets a teal bar and bold text. */
export function SidebarNav({ label, items }: { label: string; items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label}>
      <ul className="border-t border-rule">
        {items.map((item) => {
          const Icon = navIcons[item.icon];
          return (
            <li key={item.href} className="border-b border-rule">
              <Link
                href={item.href}
                aria-current={isActive(item, pathname) ? "page" : undefined}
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
