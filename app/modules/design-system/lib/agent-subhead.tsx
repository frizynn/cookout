import type { ReactNode } from "react";

interface AgentSubheadParts {
  readonly title: string;
  readonly children?: ReactNode;
}

export function AgentSubhead(parts: AgentSubheadParts): ReactNode {
  return (
    <div className="flex min-h-[32px] items-center justify-between gap-[8px] pl-[4px]">
      <h3 className="text-[12px] font-medium text-muted-foreground">{parts.title}</h3>
      {parts.children}
    </div>
  );
}
