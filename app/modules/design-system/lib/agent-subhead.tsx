import type { ReactNode } from "react";

interface AgentSubheadParts {
  readonly title: string;
  readonly children?: ReactNode;
}

export function AgentSubhead(parts: AgentSubheadParts): ReactNode {
  return (
    <div className="mt-[8px] flex min-h-[28px] items-center justify-between gap-[8px]">
      <h3 className="text-[12px] font-semibold text-muted-foreground">{parts.title}</h3>
      {parts.children}
    </div>
  );
}
