import { NavCard } from "./nav-card.tsx";
import type { ReactNode } from "react";

interface NavCardListParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function NavCardList(parts: NavCardListParts): ReactNode {
  return (
    <NavCard>
      <ul aria-label={parts.label} className="flex flex-col gap-0.5">
        {parts.children}
      </ul>
    </NavCard>
  );
}
