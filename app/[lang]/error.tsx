"use client";

import { ErrorView } from "@/components/shell/status-views";

/** Fallback error page for anything under /[lang] outside the role layouts (e.g. login). */
export default function LangError(props: { error: unknown; retry: () => void }) {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <ErrorView {...props} />
    </main>
  );
}
