"use client";

import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { LoginState } from "@/lib/auth-actions";

type Labels = Dictionary["auth"] & { logIn: string };

/**
 * Errors are shown in ink with an icon, not red: red is reserved for
 * "live" and the exam timer's last minute.
 */
function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1 flex items-start gap-1.5 text-sm font-semibold">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

export function LoginForm({
  action,
  labels,
}: {
  action: (state: LoginState, formData: FormData) => Promise<LoginState>;
  labels: Labels;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [showPassword, setShowPassword] = useState(false);

  const phoneError = state.error === "invalidPhone";
  const passwordError = state.error === "passwordRequired";
  const inputClass =
    "min-h-12 w-full border border-rule bg-white px-3 text-base text-ink aria-invalid:border-2 aria-invalid:border-ink";

  return (
    <form action={formAction} noValidate className="mt-6 space-y-5">
      {state.error === "wrongCredentials" && (
        <div role="alert" className="border-l-4 border-ink bg-white px-3 py-2">
          <p className="flex items-start gap-1.5 text-sm font-semibold">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {labels.errors.wrongCredentials}
          </p>
        </div>
      )}

      <div>
        <label htmlFor="phone" className="block font-medium">
          {labels.phone}
        </label>
        <p id="phone-hint" className="text-sm">
          {labels.phoneHint}
        </p>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={state.phone}
          aria-invalid={phoneError || undefined}
          aria-describedby={phoneError ? "phone-hint phone-error" : "phone-hint"}
          className={`${inputClass} mt-1.5 tabular-nums`}
        />
        {phoneError && <FieldError id="phone-error">{labels.errors.invalidPhone}</FieldError>}
      </div>

      <div>
        <label htmlFor="password" className="block font-medium">
          {labels.password}
        </label>
        <div className="mt-1.5 flex">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={passwordError || undefined}
            aria-describedby={passwordError ? "password-error" : undefined}
            className={`${inputClass} min-w-0 flex-1 border-r-0`}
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
        {passwordError && <FieldError id="password-error">{labels.errors.passwordRequired}</FieldError>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full bg-primary px-4 font-semibold text-white disabled:opacity-70"
      >
        {pending ? labels.loggingIn : labels.logIn}
      </button>
    </form>
  );
}
