"use client";

import { useId, useState } from "react";

export interface ChartPoint {
  key: string;
  /** 0–100 */
  value: number;
  /** Short x-axis label, already in the reader's language: "১৭ নভে". */
  xLabel: string;
  /** Full tooltip text: "Physics Test 1, 6 Dec: 41%". */
  label: string;
  /** Short value label for the last point: "57%". */
  valueLabel: string;
}

const W = 340;
const H = 200;
const PAD = { top: 16, right: 20, bottom: 30, left: 34 };

/**
 * One-series line chart, 0–100%, in plain SVG. Teal 2px line; points are
 * yellow when they are the viewer's own marks (yellow = you), teal otherwise. Hover or focus a point for
 * its tooltip. The page must also show the same data as a list or table.
 */
export function LineChart({
  points,
  ticks,
  title,
  description,
  pointTone = "you",
}: {
  points: ChartPoint[];
  /** "you" = yellow points (the student's own marks); "primary" = teal (a batch, for staff). */
  pointTone?: "you" | "primary";
  /** y gridlines, e.g. [{ value: 0, label: "০%" }, …] */
  ticks: { value: number; label: string }[];
  title: string;
  description: string;
}) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const last = points.length - 1;
  const shown = active ?? null;

  return (
    <figure className="relative max-w-xl">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-labelledby={`${id}-t ${id}-d`}
        onPointerLeave={() => setActive(null)}
      >
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{description}</desc>

        {/* Recessive grid and y labels. */}
        {ticks.map((tick) => (
          <g key={tick.value}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(tick.value)} y2={y(tick.value)} stroke="var(--color-rule)" strokeWidth={1} />
            <text x={PAD.left - 6} y={y(tick.value)} dy="0.32em" textAnchor="end" fontSize={11} fill="currentColor" opacity={0.75}>
              {tick.label}
            </text>
          </g>
        ))}

        {/* x labels: first, last and every other point between when there is room. */}
        {points.map((p, i) =>
          i === 0 || i === last || points.length <= 6 ? (
            <text
              key={`x-${p.key}`}
              x={x(i)}
              y={H - 8}
              textAnchor={i === 0 && points.length > 1 ? "start" : i === last && points.length > 1 ? "end" : "middle"}
              fontSize={11}
              fill="currentColor"
              opacity={0.75}
            >
              {p.xLabel}
            </text>
          ) : null,
        )}

        {/* Crosshair for the active point. */}
        {shown !== null && (
          <line x1={x(shown)} x2={x(shown)} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--color-ink)" strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />
        )}

        <path d={path} fill="none" stroke="var(--color-primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {points.map((p, i) => (
          <g key={p.key}>
            {/* Ring of surface colour so overlapping marks stay apart. */}
            <circle cx={x(i)} cy={y(p.value)} r={7} fill="var(--color-paper)" />
            <circle
              cx={x(i)}
              cy={y(p.value)}
              r={shown === i ? 6.5 : 5}
              fill={pointTone === "you" ? "var(--color-you)" : "var(--color-primary)"}
              stroke="var(--color-ink)"
              strokeWidth={1.5}
            />
            {/* Big, invisible hit target, also reachable by keyboard. */}
            <circle
              cx={x(i)}
              cy={y(p.value)}
              r={16}
              fill="transparent"
              tabIndex={0}
              role="img"
              aria-label={p.label}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="cursor-pointer outline-none focus-visible:stroke-primary focus-visible:stroke-2"
            />
          </g>
        ))}

        {/* Direct label on the latest point only. */}
        {last >= 0 && shown === null && (
          <text x={x(last)} y={y(points[last].value) - 12} textAnchor="end" fontSize={12} fontWeight={600} fill="currentColor">
            {points[last].valueLabel}
          </text>
        )}
      </svg>

      {shown !== null && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 w-max max-w-[min(16rem,80vw)] border border-rule bg-white px-2 py-1 text-xs shadow"
          style={{
            left: `${(x(shown) / W) * 100}%`,
            transform: `translateX(${shown > last / 2 ? "-100%" : "0"})`,
          }}
        >
          {points[shown].label}
        </div>
      )}
    </figure>
  );
}
