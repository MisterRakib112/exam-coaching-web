import { Check, X } from "lucide-react";
import { MathText } from "@/components/ui/math-text";
import { optionLabel } from "@/i18n/format";
import { cx } from "@/lib/cx";
import type { Language, QuestionOption } from "@/types";

/**
 * The answer options as large radio buttons (at least 56px tall).
 * Used by the exam screen and practice. With `reveal`, the options lock
 * and show the right answer (teal + tick) and a wrong pick (ink + cross);
 * no red or green, which mean "live" and "friend" in this app.
 */
export function OptionList({
  name,
  options,
  language,
  value,
  onChange,
  legend,
  reveal,
  labels,
}: {
  name: string;
  options: QuestionOption[];
  /** The question's own language (option letters ক খ গ ঘ or A B C D). */
  language: Language;
  value: string | null;
  onChange?: (optionId: string) => void;
  legend: string;
  reveal?: { correctOptionId: string };
  labels?: { right: string; wrong: string };
}) {
  return (
    <fieldset lang={language}>
      <legend className="sr-only">{legend}</legend>
      <div className="space-y-2">
        {options.map((option, i) => {
          const selected = value === option.id;
          const isRight = reveal && option.id === reveal.correctOptionId;
          const isWrongPick = reveal && selected && !isRight;
          return (
            <label
              key={option.id}
              className={cx(
                "flex min-h-14 cursor-pointer items-center gap-3 border bg-white px-3 py-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
                !reveal && selected && "border-2 border-primary bg-primary/5",
                !reveal && !selected && "border-rule hover:border-primary/50",
                isRight && "border-2 border-primary bg-primary/10",
                isWrongPick && "border-2 border-ink",
                reveal && !isRight && !isWrongPick && "border-rule opacity-80",
                reveal && "cursor-default",
              )}
            >
              {/* Interactive only when the parent passes onChange (exam, practice).
                  Server-rendered reviews get a read-only, disabled copy. */}
              {onChange ? (
                <input
                  type="radio"
                  name={name}
                  value={option.id}
                  checked={selected}
                  disabled={Boolean(reveal)}
                  onChange={() => onChange(option.id)}
                  className="sr-only"
                />
              ) : (
                <input
                  type="radio"
                  name={name}
                  value={option.id}
                  defaultChecked={selected}
                  disabled
                  className="sr-only"
                />
              )}
              <span
                aria-hidden
                className={cx(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                  selected || isRight ? "border-primary bg-primary text-white" : "border-rule",
                  isWrongPick && "border-ink bg-ink text-white",
                )}
              >
                {optionLabel(i, language)}
              </span>
              <MathText text={option.text} className="min-w-0 flex-1 font-exam text-lg leading-snug" />
              {isRight && (
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">
                  <Check aria-hidden className="size-5" />
                  <span className="sr-only sm:not-sr-only">{labels?.right}</span>
                </span>
              )}
              {isWrongPick && (
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                  <X aria-hidden className="size-5" />
                  <span className="sr-only sm:not-sr-only">{labels?.wrong}</span>
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
