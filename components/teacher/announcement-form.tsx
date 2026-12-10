"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, TextArea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill, formatNumber } from "@/i18n/format";
import { postAnnouncement } from "@/lib/actions/teacher";

const MAX = 1000;

export function AnnouncementForm({
  lang,
  batches,
  t,
  sendLabel,
}: {
  lang: Locale;
  batches: { id: string; name: string }[];
  t: Dictionary["announce"];
  sendLabel: string;
}) {
  const toast = useToast();
  const [batchId, setBatchId] = useState(batches.length === 1 ? batches[0].id : "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<"batch" | "message" | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!batchId) return setError("batch");
    if (!message.trim() || message.length > MAX) return setError("message");
    startTransition(async () => {
      const result = await postAnnouncement(batchId, message);
      if (result.ok) {
        setMessage("");
        setError(null);
        toast(t.sent);
      } else {
        setError(result.error ?? "message");
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Select
        id="an-batch"
        label={t.batch}
        placeholder={t.chooseBatch}
        value={batchId}
        onChange={(e) => setBatchId(e.target.value)}
        options={batches.map((b) => ({ value: b.id, label: b.name }))}
        error={error === "batch" ? t.errorBatch : undefined}
      />
      <TextArea
        id="an-message"
        label={t.message}
        hint={t.messageHint}
        rows={4}
        maxLength={MAX}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={error === "message" ? t.errorMessage : undefined}
      />
      <p className="-mt-2 text-right text-xs tabular-nums" aria-live="polite">
        {fill(t.chars, { n: formatNumber(message.length, lang) })}
      </p>
      <Button type="submit" variant="primary" size="lg" full disabled={pending}>
        {pending ? t.sending : sendLabel}
      </Button>
    </form>
  );
}
