import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface EmptyStateParts {
  readonly icon: AgentIconName;
  readonly title: string;
  readonly text: string;
  readonly children?: ReactNode;
}

export function EmptyState(parts: EmptyStateParts): ReactNode {
  return (
    <div className="flex flex-col items-center gap-[6px] rounded-[14px] border border-dashed px-[20px] py-[24px] text-center">
      <span className="mb-[4px] inline-flex size-[40px] items-center justify-center rounded-[10px] bg-tint text-muted-foreground">
        <AgentIcon name={parts.icon} size={20} />
      </span>
      <p className="text-[13.5px] font-medium">{parts.title}</p>
      <p className="max-w-[260px] text-[12.5px] text-muted-foreground text-pretty">{parts.text}</p>
      {parts.children}
    </div>
  );
}
