import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * The "merit list" look: rows separated by thin rules, like a printed list.
 * Use instead of card grids.
 */
export function RuledList({
  children,
  className,
  label,
  ordered,
}: {
  children: ReactNode;
  className?: string;
  /** Accessible name for the list, if it has no visible heading. */
  label?: string;
  ordered?: boolean;
}) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag aria-label={label} className={cx("border-t border-rule", className)}>
      {children}
    </Tag>
  );
}

export type RowHighlight = "you" | "friend";

/**
 * One row. `highlight="you"` paints it yellow (always the current user),
 * `"friend"` green. With `href` the whole row is a link.
 */
export function RuledRow({
  children,
  href,
  highlight,
  className,
  innerClassName,
}: {
  children: ReactNode;
  href?: string;
  highlight?: RowHighlight;
  className?: string;
  innerClassName?: string;
}) {
  const inner = cx("flex min-h-12 items-center gap-3 px-2 py-2", innerClassName);
  return (
    <li
      className={cx(
        "border-b border-rule",
        highlight === "you" && "bg-you",
        highlight === "friend" && "bg-friend",
        className,
      )}
    >
      {href ? (
        <Link href={href} className={cx(inner, "hover:bg-ink/5")}>
          {children}
        </Link>
      ) : (
        <div className={inner}>{children}</div>
      )}
    </li>
  );
}

/** A small label/value pair inside a row, e.g. "Marks 25". */
export function RowMeta({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("text-sm text-ink/80", className)}>{children}</span>;
}
