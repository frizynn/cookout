import type { ReactNode } from "react";

interface AgentFactParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function AgentFact(parts: AgentFactParts): ReactNode {
  return (
    <div className="flex min-h-[34px] items-center gap-[8px] text-[13px] max-md:min-h-[44px]">
      <span className="w-[96px] shrink-0 text-muted-foreground">{parts.label}</span>
      <span className="flex min-w-0 flex-1 items-center gap-[6px] truncate">{parts.children}</span>
    </div>
  );
}
