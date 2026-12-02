import type { ReactNode } from "react";

interface PanelCardParts {
  readonly children: ReactNode;
}

export function PanelCard(parts: PanelCardParts): ReactNode {
  return <div className="flex flex-col gap-0.5 rounded-[14px] border bg-raised p-1">{parts.children}</div>;
}
