import type { NavDrop } from "./nav-drop.ts";
import type { ReactNode } from "react";

interface NavRowParts {
  readonly drop: NavDrop | null;
  readonly children: ReactNode;
}

export function NavRow(parts: NavRowParts): ReactNode {
  const { drop } = parts;
  if (drop === null) {
    return <li className="flex min-w-0">{parts.children}</li>;
  }
  const handlePointerDown = drop.onPointerDown;
  return (
    <li className={`flex min-w-0 ${drop.mark}`} data-drop={drop.key} onPointerDown={handlePointerDown}>
      {parts.children}
    </li>
  );
}
