import type { ReactNode } from "react";

interface AgentSplitParts {
  readonly children: ReactNode;
}

export function AgentSplit(parts: AgentSplitParts): ReactNode {
  return <div className="relative flex min-h-0 flex-1">{parts.children}</div>;
}
