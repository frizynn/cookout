import type { ReactNode } from "react";

interface AgentHeaderToolsParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function AgentHeaderTools(parts: AgentHeaderToolsParts): ReactNode {
  return (
    <div aria-label={parts.label} className="ml-auto flex shrink-0 items-center gap-[2px]" role="toolbar">
      {parts.children}
    </div>
  );
}
