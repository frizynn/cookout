import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function DismissIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <path d="M4 4l8 8M12 4l-8 8" />
    </MenuIconFrame>
  );
}
