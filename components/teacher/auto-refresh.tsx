"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";

/** Re-fetches the page's server data every `seconds` (live exam counts), plus a manual button. */
export function AutoRefresh({ seconds, note, label }: { seconds: number; note: string; label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const id = setInterval(() => startTransition(() => router.refresh()), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span>{note}</span>
      <Button variant="ghost" onClick={() => startTransition(() => router.refresh())} disabled={pending}>
        <RefreshCw aria-hidden className={pending ? "size-4 animate-spin" : "size-4"} />
        {label}
      </Button>
    </div>
  );
}
