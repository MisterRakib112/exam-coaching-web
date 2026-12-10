"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { useLocaleDictionary } from "@/i18n/client";

/** Error state for every page under /[lang]: what happened and two ways out. */
export default function LangError({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang, t } = useLocaleDictionary();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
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
    </main>
  );
}
