"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { useLocaleDictionary } from "@/i18n/client";

/*
 * Not-found and error views used by the not-found.tsx and error.tsx files.
 * They are Client Components (error boundaries must be), so they read the
 * language from the URL. "Go to home" opens /bn or /en, which sends each
 * person to their own home page (or to login).
 */

export function NotFoundView() {
  const { lang, t } = useLocaleDictionary();
  return (
    <div className="py-6">
      <p aria-hidden className="text-5xl font-semibold tabular-nums text-ink/40">
        {t.notFound.code}
      </p>
      <EmptyState
        className="mt-4"
        title={t.notFound.title}
        message={t.notFound.message}
        action={
          <ButtonLink href={`/${lang}`} variant="primary">
            {t.common.goHome}
          </ButtonLink>
        }
      />
    </div>
  );
}

export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang, t } = useLocaleDictionary();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="py-6">
      <ErrorState
        title={t.common.errorTitle}
        message={t.common.errorMessage}
        action={
          <>
            <Button variant="primary" onClick={() => retry()}>
              {t.common.tryAgain}
            </Button>
            <ButtonLink href={`/${lang}`} variant="secondary">
              {t.common.goHome}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
