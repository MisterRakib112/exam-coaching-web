import { CircleAlert, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Spinning circle. Decorative: pair it with text (see <Loading>). */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cx("size-5 animate-spin text-primary", className)}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Loading state for a page or section. */
export function Loading({ label, className }: { label: string; className?: string }) {
  return (
    <div role="status" className={cx("flex items-center gap-2 py-6 text-sm", className)}>
      <Spinner />
      {label}
    </div>
  );
}

/** Empty state: what is missing and what to do about it. */
export function EmptyState({
  title,
  message,
  action,
  icon,
  className,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("border-y border-rule px-4 py-8 text-center", className)}>
      <div className="flex justify-center text-ink/60" aria-hidden>
        {icon ?? <Inbox className="size-8" />}
      </div>
      <p className="mt-2 font-semibold">{title}</p>
      {message && <p className="mx-auto mt-1 max-w-sm text-sm">{message}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Error state: what went wrong and a way out. */
export function ErrorState({
  title,
  message,
  action,
  className,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div role="alert" className={cx("border-y-2 border-ink px-4 py-8 text-center", className)}>
      <CircleAlert aria-hidden className="mx-auto size-8" />
      <p className="mt-2 font-semibold">{title}</p>
      {message && <p className="mx-auto mt-1 max-w-sm text-sm">{message}</p>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

/** Horizontal bar. `tone` follows the colour rules (you = yellow, friend = green). */
export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "primary",
  className,
}: {
  value: number;
  max?: number;
  label: string;
  tone?: "primary" | "you" | "friend" | "ink";
  className?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cx("h-2.5 w-full bg-rule", className)}
    >
      <div
        className={cx(
          "h-full",
          tone === "primary" && "bg-primary",
          tone === "you" && "bg-you outline outline-1 -outline-offset-1 outline-ink/40",
          // Diagonal stripes give the friend's bar a texture as well as a colour,
          // because green and yellow are close for some readers.
          tone === "friend" &&
            "bg-friend bg-[repeating-linear-gradient(135deg,rgb(30_34_48/0.28)_0_1.5px,transparent_1.5px_6px)] outline outline-1 -outline-offset-1 outline-ink/40",
          tone === "ink" && "bg-ink",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
