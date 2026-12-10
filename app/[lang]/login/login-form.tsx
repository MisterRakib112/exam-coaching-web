"use client";

import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { controlClass, Field, TextInput } from "@/components/ui/field";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { LoginState } from "@/lib/auth-actions";
import { cx } from "@/lib/cx";

type Labels = Dictionary["auth"] & { logIn: string };

export function LoginForm({
  action,
  labels,
}: {
  action: (state: LoginState, formData: FormData) => Promise<LoginState>;
  labels: Labels;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [showPassword, setShowPassword] = useState(false);
  const passwordError = state.error === "passwordRequired";

  return (
    <form action={formAction} noValidate className="mt-6 space-y-5">
      {state.error === "wrongCredentials" && (
        <p role="alert" className="flex items-start gap-1.5 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {labels.errors.wrongCredentials}
        </p>
      )}

      <TextInput
        id="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        label={labels.phone}
        hint={labels.phoneHint}
        error={state.error === "invalidPhone" ? labels.errors.invalidPhone : undefined}
        defaultValue={state.phone}
        className="[&_input]:tabular-nums"
      />

      <Field
        id="password"
        label={labels.password}
        error={passwordError ? labels.errors.passwordRequired : undefined}
      >
        <div className="flex">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={passwordError || undefined}
            aria-describedby={passwordError ? "password-error" : undefined}
            className={cx(controlClass, "min-h-12 min-w-0 flex-1 border-r-0")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? labels.hidePassword : labels.showPassword}
            aria-pressed={showPassword}
            className="flex min-h-12 min-w-12 items-center justify-center border border-rule bg-white text-primary"
          >
            {showPassword ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          </button>
        </div>
      </Field>

      <Button type="submit" variant="primary" size="lg" full disabled={pending}>
        {pending ? labels.loggingIn : labels.logIn}
      </Button>
    </form>
  );
}
