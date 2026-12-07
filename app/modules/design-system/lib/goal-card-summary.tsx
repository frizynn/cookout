import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface GoalCardSummaryParts {
  readonly label: string;
  readonly text: string;
}

export function GoalCardSummary(parts: GoalCardSummaryParts): ReactNode {
  return (
    <summary className="flex min-h-[32px] cursor-pointer list-none items-center gap-[8px] rounded-[10px] border bg-background px-[12px] py-[6px] text-[13px] hover:bg-hover group-open/goal:rounded-b-none group-open/goal:border-b-0 max-md:min-h-[40px] [&::-webkit-details-marker]:hidden [&>svg:last-child]:transition-transform group-open/goal:[&>svg:last-child]:rotate-180">
      <AgentIcon name="target" size={14} />
      <span className="shrink-0 font-medium">{parts.label}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground group-open/goal:invisible">{parts.text}</span>
      <AgentIcon name="chevron" size={14} />
    </summary>
  );
}
