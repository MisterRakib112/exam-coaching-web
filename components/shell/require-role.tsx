import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth";
import type { Role, User } from "@/types";

/**
 * Renders its children only for a logged-in user with `role`; anyone else
 * is redirected (see requireUser). Reads the cookie, so always place it
 * inside <Suspense>. Pass a function to use the user in the content.
 */
export async function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: ReactNode | ((user: User) => ReactNode);
}) {
  const user = await requireUser(role);
  return typeof children === "function" ? children(user) : children;
}
