import type { ReactNode } from "react";

interface AgentBarsParts {
  readonly label: string;
  readonly days: readonly number[];
}

interface Bar {
  readonly at: string;
  readonly look: string;
}

const HEIGHTS = ["h-[2px]", "h-[4px]", "h-[6px]", "h-[8px]", "h-[10px]", "h-[12px]", "h-[14px]", "h-[16px]"] as const;
const LOWEST = 0;
const NONE = 0;
const STEP = 1;

function heightOf(runs: number, most: number): string {
  if (most === NONE) {
    return HEIGHTS[LOWEST];
  }
  return HEIGHTS[Math.round((runs / most) * (HEIGHTS.length - STEP))] ?? HEIGHTS[LOWEST];
}

export function AgentBars(parts: AgentBarsParts): ReactNode {
  const most = Math.max(NONE, ...parts.days);
  const bars: readonly Bar[] = parts.days.map((runs, at) => ({ at: String(at), look: heightOf(runs, most) }));
  return (
    <span className="ml-auto inline-flex h-[16px] shrink-0 items-end gap-[2px]">
      <span className="sr-only">{parts.label}</span>
      {bars.map((bar) => (
        <span aria-hidden="true" className={`w-[5px] rounded-[1px] bg-muted-foreground/40 ${bar.look}`} key={bar.at} />
      ))}
    </span>
  );
}
