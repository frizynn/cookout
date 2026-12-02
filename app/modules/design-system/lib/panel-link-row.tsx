import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";

interface PanelLinkRowParts {
  readonly title: string;
  readonly detail: string;
  readonly href: string;
  readonly children?: ReactNode;
}

export function PanelLinkRow(parts: PanelLinkRowParts): ReactNode {
  return (
    <a
      className="flex min-h-[36px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] hover:bg-hover focus-visible:ring-1 focus-visible:outline-none"
      data-look="row"
      href={parts.href}
    >
      {parts.children}
      <TwoLines detail={parts.detail} title={parts.title} />
    </a>
  );
}
