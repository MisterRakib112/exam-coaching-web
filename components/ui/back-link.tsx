import { ChevronLeft } from "lucide-react";
import Link from "next/link";

/** "‹ Exams" — a quiet way back to the parent page. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="-ml-2 mb-2 inline-flex min-h-11 items-center gap-1 px-2 text-sm text-primary">
      <ChevronLeft aria-hidden className="size-4" />
      {label}
    </Link>
  );
}
