import type { ReactNode } from "react";

interface DiffStatParts {
  readonly added: number;
  readonly removed: number;
}

export function DiffStat(parts: DiffStatParts): ReactNode {
  return (
    <span className="grid shrink-0 grid-cols-[auto_auto] gap-[8px] font-mono text-[12px] tabular-nums">
      <span className="text-online">{`+${String(parts.added)}`}</span>
      <span className="text-destructive">{`−${String(parts.removed)}`}</span>
    </span>
  );
}
