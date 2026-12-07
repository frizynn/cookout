import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function PlayIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <path d="M5.25 3.25v9.5l7.5-4.75z" />
    </MenuIconFrame>
  );
}
