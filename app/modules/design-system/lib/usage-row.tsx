import type { ReactNode } from "react";

const FULL = 100;

interface UsageRowParts {
  readonly label: string;
  readonly percent: number;
  readonly detail: string;
}

export function UsageRow(parts: UsageRowParts): ReactNode {
  const width = Math.min(FULL, parts.percent);
  return (
    <div className="grid grid-cols-[1fr_auto] gap-x-[8px] gap-y-[4px] px-[8px] py-[6px]" data-usage="">
      <span className="font-medium text-foreground">{parts.label}</span>
      <span className="text-muted-foreground tabular-nums">{`${String(parts.percent)}%`}</span>
      <svg aria-hidden="true" className="col-span-2 h-[4px] w-full" preserveAspectRatio="none" viewBox="0 0 100 4">
        <rect className="fill-foreground/10" height="4" rx="2" width="100" />
        <rect className="fill-foreground/60" height="4" rx="2" width={width} />
      </svg>
      <span className="col-span-2 text-[12px] text-muted-foreground tabular-nums">{parts.detail}</span>
    </div>
  );
}
