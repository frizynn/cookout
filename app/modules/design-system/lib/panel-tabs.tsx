import type { ReactNode } from "react";
import { Segmented } from "./segmented.tsx";

interface PanelTabsParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function PanelTabs(parts: PanelTabsParts): ReactNode {
  return (
    <div className="sticky top-0 z-10 bg-card px-[12px] pt-[12px]">
      <Segmented label={parts.label}>{parts.children}</Segmented>
    </div>
  );
}
