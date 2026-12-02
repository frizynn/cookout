import type { ReactNode } from "react";

interface NavCardParts {
  readonly children: ReactNode;
}

export function NavCard(parts: NavCardParts): ReactNode {
  return <div className="mx-3 rounded-[14px] border bg-raised p-1">{parts.children}</div>;
}
