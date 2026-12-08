import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

const NONE = 0;

interface BackgroundCountParts {
  readonly count: number;
}

export function BackgroundCount(parts: BackgroundCountParts): ReactNode {
  if (parts.count <= NONE) {
    return null;
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center gap-[3px] text-[12px] text-muted-foreground tabular-nums"
      data-background=""
    >
      <AgentIcon name="circle-dashed" size={13} />
      {String(parts.count)}
    </span>
  );
}
