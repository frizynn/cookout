import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function ShareIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <path d="M8 10V2.5M5.25 5.25 8 2.5l2.75 2.75M3.5 8.5v4.5h9V8.5" />
    </MenuIconFrame>
  );
}
