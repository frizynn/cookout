import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface FactRowParts {
  readonly icon: AgentIconName;
  readonly label: string;
  readonly children: ReactNode;
}

export function FactRow(parts: FactRowParts): ReactNode {
  return (
    <div className="flex min-h-[40px] items-center gap-[10px] px-[10px] text-[13px] max-md:min-h-[44px]">
      <span className="flex w-[104px] shrink-0 items-center gap-[8px] text-muted-foreground">
        <AgentIcon name={parts.icon} size={15} />
        {parts.label}
      </span>
      <span className="flex min-w-0 flex-1 items-center justify-end gap-[4px] text-right">{parts.children}</span>
    </div>
  );
}
