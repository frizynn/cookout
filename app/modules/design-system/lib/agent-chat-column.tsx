import type { ReactNode } from "react";

interface AgentChatColumnParts {
  readonly children: ReactNode;
}

export function AgentChatColumn(parts: AgentChatColumnParts): ReactNode {
  return <div className="flex min-h-0 min-w-0 flex-1 flex-col md:min-w-[320px]">{parts.children}</div>;
}
