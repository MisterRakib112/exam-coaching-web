import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n";
import { logout } from "@/lib/auth-actions";

/** "Log out" / "লগ আউট". Secondary (outline): never the screen's primary action. */
export function LogoutButton({ lang, label }: { lang: Locale; label: string }) {
  return (
    <form action={logout.bind(null, lang)}>
      <Button type="submit" variant="secondary" full>
        <LogOut aria-hidden className="size-5" />
        {label}
      </Button>
    </form>
  );
}
