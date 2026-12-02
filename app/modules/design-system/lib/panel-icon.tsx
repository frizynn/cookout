import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function PanelIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <rect height="11" rx="2" width="12" x="2" y="2.5" />
      <path d="M10 2.5v11" />
    </MenuIconFrame>
  );
}
