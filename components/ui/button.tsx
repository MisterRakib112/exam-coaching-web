import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

interface StyleProps {
  /** primary = the ONE main action on a screen; secondary = outline; ghost = text only. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
}

export function buttonClass({ variant = "secondary", size = "md", full = false }: StyleProps = {}) {
  return cx(
    "inline-flex items-center justify-center gap-2 text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    size === "md" ? "min-h-11 px-4 text-sm" : "min-h-12 px-5 text-base",
    variant === "primary" && "bg-primary text-white hover:bg-primary/90",
    variant === "secondary" && "border border-primary bg-white text-primary hover:bg-primary/5",
    variant === "ghost" && "text-primary hover:bg-primary/10",
    full && "w-full",
  );
}

export function Button({
  variant,
  size,
  full,
  className,
  type = "button",
  ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cx(buttonClass({ variant, size, full }), className)} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({
  variant,
  size,
  full,
  className,
  ...props
}: StyleProps & ComponentProps<typeof Link>) {
  return <Link className={cx(buttonClass({ variant, size, full }), className)} {...props} />;
}
