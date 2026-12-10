import { Suspense } from "react";
import type { NavItem } from "./nav";
import { SidebarActive } from "./nav-active";
import { SidebarList } from "./nav-lists";

/** Teacher/admin sidebar links: plain first, then with the current page highlighted. */
export function SidebarNav(props: { label: string; items: NavItem[] }) {
  return (
    <Suspense fallback={<SidebarList {...props} />}>
      <SidebarActive {...props} />
    </Suspense>
  );
}
