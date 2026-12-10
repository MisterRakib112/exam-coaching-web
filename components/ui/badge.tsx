import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type BadgeTone = "neutral" | "primary" | "solid" | "live" | "you" | "friend";

/**
 * Small label. `live` is the only red one (CLAUDE.md: red means live).
 * `you` = yellow (the current user), `friend` = green (the friend).
 */
export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1 px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "neutral" && "border border-rule bg-white text-ink",
        tone === "primary" && "bg-primary/10 text-primary",
        tone === "solid" && "bg-ink text-white",
        tone === "live" && "bg-live text-white",
        tone === "you" && "bg-you text-ink",
        tone === "friend" && "bg-friend text-ink",
        className,
      )}
    >
      {tone === "live" && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-white" />}
      {children}
    </span>
  );
}
