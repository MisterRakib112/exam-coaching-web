import { useId, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/** A page section with an h2 that names it for screen readers. */
export function Section({
  title,
  action,
  children,
  className,
}: {
  title: ReactNode;
  /** Small link or button shown on the right of the heading. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cx("mt-8 first:mt-0", className)}>
      <div className="mb-2 flex min-h-11 items-end justify-between gap-3">
        <h2 id={id} className="text-lg font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Page title. */
export function PageTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cx("text-2xl font-semibold", className)}>{children}</h1>;
}
