import { Suspense } from "react";
import type { NavItem } from "./nav";
import { TabBarActive } from "./nav-active";
import { TabBarList } from "./nav-lists";

/** Student tab bar: plain first, then with the current tab highlighted. */
export function TabBar(props: { label: string; items: NavItem[] }) {
  return (
    <Suspense fallback={<TabBarList {...props} />}>
      <TabBarActive {...props} />
    </Suspense>
  );
}
