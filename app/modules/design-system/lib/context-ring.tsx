import type { ReactNode } from "react";

const SIZE = 14;
const RADIUS = 5.5;
const CENTER = 7;
const TURN = 2;
const ROUND = TURN * Math.PI * RADIUS;
const FULL = 100;
const WARN = 80;

interface ContextRingParts {
  readonly percent: number;
}

function toneOf(percent: number): string {
  if (percent >= WARN) {
    return "text-amber-600 dark:text-amber-400";
  }
  return "text-foreground/70";
}

export function ContextRing(parts: ContextRingParts): ReactNode {
  const used = (ROUND * Math.min(FULL, parts.percent)) / FULL;
  return (
    <svg
      aria-hidden="true"
      className={`shrink-0 -rotate-90 ${toneOf(parts.percent)}`}
      height={SIZE}
      viewBox="0 0 14 14"
      width={SIZE}
    >
      <circle
        className="opacity-20"
        cx={CENTER}
        cy={CENTER}
        fill="none"
        r={RADIUS}
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx={CENTER}
        cy={CENTER}
        fill="none"
        r={RADIUS}
        stroke="currentColor"
        strokeDasharray={`${String(used)} ${String(ROUND)}`}
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}
