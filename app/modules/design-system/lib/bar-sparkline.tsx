import type { ReactNode } from "react";

interface BarSparklineParts {
  readonly label: string;
  readonly days: readonly number[];
  readonly first: string;
  readonly last: string;
}

const HEIGHT = 40;
const WIDTH = 100;
const GAP = 0.55;
const FLOOR = 2;
const NONE = 0;
const ONE = 1;
const HALF = 2;

interface Bar {
  readonly at: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
  readonly runs: number;
}

function barsOf(days: readonly number[]): readonly Bar[] {
  const most = Math.max(ONE, ...days);
  const slot = WIDTH / Math.max(ONE, days.length);
  return days.map((runs, at) => ({
    at,
    height: Math.max(FLOOR, (runs / most) * HEIGHT),
    left: at * slot + (slot * GAP) / HALF,
    runs,
    width: slot * (ONE - GAP),
  }));
}

function toneOf(runs: number): string {
  if (runs === NONE) {
    return "fill-switch-off";
  }
  return "fill-link";
}

export function BarSparkline(parts: BarSparklineParts): ReactNode {
  return (
    <figure className="flex flex-col gap-[6px]">
      <svg
        aria-label={parts.label}
        className="h-[40px] w-full"
        preserveAspectRatio="none"
        role="img"
        viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      >
        {barsOf(parts.days).map((bar) => (
          <rect
            className={toneOf(bar.runs)}
            height={bar.height}
            key={bar.at}
            rx={0.8}
            width={bar.width}
            x={bar.left}
            y={HEIGHT - bar.height}
          />
        ))}
      </svg>
      <figcaption className="flex justify-between text-[11px] text-faint">
        <span>{parts.first}</span>
        <span>{parts.last}</span>
      </figcaption>
    </figure>
  );
}
