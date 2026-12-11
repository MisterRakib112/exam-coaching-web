"use client";

import { ErrorView } from "@/components/shell/status-views";

/** Error page inside the role's layout, so the header and menu stay. */
export default function RoleError(props: { error: unknown; retry: () => void }) {
  return <ErrorView {...props} />;
}
