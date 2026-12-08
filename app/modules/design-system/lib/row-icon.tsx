import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface RowIconParts {
  readonly icon: AgentIconName;
}

export function RowIcon(parts: RowIconParts): ReactNode {
  return (
    <span
      className="inline-flex size-[32px] shrink-0 items-center justify-center rounded-[8px] bg-tint text-muted-foreground"
      data-row-icon=""
    >
      <AgentIcon name={parts.icon} />
    </span>
  );
}
