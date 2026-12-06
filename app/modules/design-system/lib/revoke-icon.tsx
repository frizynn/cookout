import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function RevokeIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M3.95 3.95l8.1 8.1" />
    </MenuIconFrame>
  );
}
