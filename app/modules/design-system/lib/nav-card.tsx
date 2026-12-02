import type { ReactNode } from "react";

interface NavCardParts {
  readonly children: ReactNode;
}

export function NavCard(parts: NavCardParts): ReactNode {
  return (
    <div className="rounded-[14px] border bg-raised p-[4px]" data-look="card">
      {parts.children}
    </div>
  );
}
