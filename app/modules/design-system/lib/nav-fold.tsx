import { AgentIcon } from "./agent-icon.tsx";
import { NavCardList } from "./nav-card-list.tsx";
import type { ReactNode } from "react";

interface NavFoldParts {
  readonly label: string;
  readonly count: number;
  readonly children: ReactNode;
}

export function NavFold(parts: NavFoldParts): ReactNode {
  return (
    <details className="group/fold mt-[6px]">
      <summary className="flex min-h-[32px] cursor-pointer list-none items-center gap-[6px] rounded-[8px] px-[8px] text-[12.5px] font-medium text-muted-foreground hover:bg-hover max-md:min-h-[44px] [&::-webkit-details-marker]:hidden [&>svg:first-child]:transition-transform [&>svg:first-child]:duration-150 group-open/fold:[&>svg:first-child]:rotate-90">
        <AgentIcon name="fold" size={14} />
        <span className="flex-1">{parts.label}</span>
        <span className="text-[12px] tabular-nums">{parts.count}</span>
      </summary>
      <NavCardList label={parts.label}>{parts.children}</NavCardList>
    </details>
  );
}
