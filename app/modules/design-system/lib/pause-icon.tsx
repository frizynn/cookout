import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function PauseIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <path d="M5.5 3.5v9M10.5 3.5v9" />
    </MenuIconFrame>
  );
}
