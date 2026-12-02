import type { ReactNode } from "react";

interface PanelItemParts {
  readonly children: ReactNode;
}

export function PanelItem(parts: PanelItemParts): ReactNode {
  return <div className="flex flex-col gap-2 px-2.5 py-2">{parts.children}</div>;
}
