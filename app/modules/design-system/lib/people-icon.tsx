import { MenuIconFrame } from "./menu-icon-frame.tsx";
import type { ReactNode } from "react";

export function PeopleIcon(): ReactNode {
  return (
    <MenuIconFrame>
      <circle cx="6" cy="5.5" r="2.5" />
      <path d="M1.5 13.5c.5-2.5 2.3-4 4.5-4s4 1.5 4.5 4M11 3.2a2.4 2.4 0 010 4.6M12.5 9.8c1 .6 1.8 1.9 2 3.7" />
    </MenuIconFrame>
  );
}
