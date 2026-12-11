"use client";

import { NotFoundView } from "@/components/shell/status-views";

/** Shown when a page under /[lang] calls notFound() outside the role layouts. */
export default function LangNotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <NotFoundView />
    </main>
  );
}
