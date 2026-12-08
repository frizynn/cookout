import type { ReactNode } from "react";

interface SplitMeterCountParts {
  readonly label: string;
  readonly count: number;
}

export function SplitMeterCount(parts: SplitMeterCountParts): ReactNode {
  return (
    <span className="mr-[10px] inline-flex items-baseline gap-[4px] whitespace-nowrap">
      <span className="font-semibold text-foreground tabular-nums">{parts.count}</span>
      {parts.label}
    </span>
  );
}
