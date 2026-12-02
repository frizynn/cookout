import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function InboxIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <path d="M5 7.5V2h6v5.5" />
      <path d="M5 2l3 2.5L11 2" />
      <path d="M2 9.5h3l1 1.5h4l1-1.5h3" />
      <path d="M2 9.5V13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5" />
    </MenuIconFrame>
  );
}
