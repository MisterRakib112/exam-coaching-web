"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { NavItem } from "./nav";
import { LanguageLinks, SidebarList, TabBarList } from "./nav-lists";

/** Hidden on the exam screen, which has its own Previous / Next bar. */
export function TabBarActive({ label, items }: { label: string; items: NavItem[] }) {
  const pathname = usePathname();
  if (pathname.endsWith("/take")) return null;
  return <TabBarList label={label} items={items} pathname={pathname} />;
}

export function SidebarActive({ label, items }: { label: string; items: NavItem[] }) {
  return <SidebarList label={label} items={items} pathname={usePathname()} />;
}

export function LanguageSwitchActive(props: { current: Locale; label: string; names: Record<Locale, string> }) {
  const rest = usePathname().split("/").slice(2).join("/");
  return <LanguageLinks {...props} rest={rest} />;
}
