import type { ReactNode } from "react";

interface PanelStackParts {
  readonly children: ReactNode;
}

export function PanelStack(parts: PanelStackParts): ReactNode {
  return <div className="flex flex-1 flex-col gap-4 p-3">{parts.children}</div>;
}
