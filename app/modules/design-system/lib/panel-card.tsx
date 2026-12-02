import type { ReactNode } from "react";

interface PanelCardParts {
  readonly children: ReactNode;
}

export function PanelCard(parts: PanelCardParts): ReactNode {
  return (
    <div className="flex flex-col rounded-[14px] border bg-raised p-[4px]" data-look="card">
      {parts.children}
    </div>
  );
}
