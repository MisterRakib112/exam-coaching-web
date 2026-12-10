import { LogOut } from "lucide-react";
import type { Locale } from "@/i18n";
import { logout } from "@/lib/auth-actions";

/** "Log out" / "লগ আউট". A secondary (outline) button: never the screen's primary action. */
export function LogoutButton({ lang, label }: { lang: Locale; label: string }) {
  return (
    <form action={logout.bind(null, lang)}>
      <button
        type="submit"
        className="flex min-h-11 w-full items-center justify-center gap-2 border border-primary px-4 font-medium text-primary"
      >
        <LogOut aria-hidden className="size-5" />
        {label}
      </button>
    </form>
  );
}
