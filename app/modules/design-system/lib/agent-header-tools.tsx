import type { ReactNode } from "react";

interface AgentHeaderToolsParts {
  readonly label: string;
  readonly besidePanel: boolean;
  readonly children: ReactNode;
}

function lookOf(besidePanel: boolean): string {
  const shape = "ml-auto flex shrink-0 items-center gap-[2px]";
  if (besidePanel) {
    return `${shape} md:hidden`;
  }
  return shape;
}

export function AgentHeaderTools(parts: AgentHeaderToolsParts): ReactNode {
  return (
    <div aria-label={parts.label} className={lookOf(parts.besidePanel)} role="toolbar">
      {parts.children}
    </div>
  );
}
