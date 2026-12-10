"use client";

import { useState, useTransition } from "react";
import { Checkbox } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { setHideName } from "@/lib/actions/settings";

/** "Hide my name from other students": saves at once, with a short "Saved" toast. */
export function HideNameToggle({
  initial,
  label,
  hint,
  savedLabel,
  failedLabel,
}: {
  initial: boolean;
  label: string;
  hint: string;
  savedLabel: string;
  failedLabel: string;
}) {
  const [hidden, setHidden] = useState(initial);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  return (
    <div>
      <Checkbox
        label={label}
        checked={hidden}
        disabled={pending}
        aria-describedby="hide-name-hint"
        onChange={(e) => {
          const next = e.currentTarget.checked;
          setHidden(next);
          startTransition(async () => {
            try {
              setHidden(await setHideName(next));
              toast(savedLabel);
            } catch {
              setHidden(!next);
              toast(failedLabel);
            }
          });
        }}
      />
      <p id="hide-name-hint" className="text-sm">
        {hint}
      </p>
    </div>
  );
}
