import { cx } from "@/lib/cx";

export type MasteryLevel = "notStarted" | "weak" | "gettingThere" | "strong";

const FILLED: Record<MasteryLevel, number> = { notStarted: 0, weak: 1, gettingThere: 2, strong: 3 };

/**
 * Three small steps: 0 filled = not started, 1 = weak, 2 = getting there,
 * 3 = strong. Shape and the text label carry the meaning, not colour.
 */
export function MasteryMeter({ level, label }: { level: MasteryLevel; label: string }) {
  const filled = FILLED[level];
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="flex items-end gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cx(
              "w-1.5 border border-primary",
              i === 0 ? "h-2" : i === 1 ? "h-3" : "h-4",
              i < filled ? "bg-primary" : "bg-white",
            )}
          />
        ))}
      </span>
      <span className="text-sm">{label}</span>
    </span>
  );
}
