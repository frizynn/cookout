import type { ReactNode } from "react";
import { Segmented } from "./segmented.tsx";

interface SidebarTabsParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function SidebarTabs(parts: SidebarTabsParts): ReactNode {
  return (
    <div className="shrink-0 px-[12px] pb-[12px]">
      <Segmented label={parts.label}>{parts.children}</Segmented>
    </div>
  );
}
