import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface ConversationPickerRowParts {
  readonly title: string;
  readonly detail: string;
  readonly current: boolean;
}

function lookOf(current: boolean): string {
  const shape = "flex min-h-[36px] items-center gap-[8px] rounded-[6px] px-[8px] py-[6px]";
  if (current) {
    return `${shape} bg-tint`;
  }
  return `${shape} text-muted-foreground`;
}

export function ConversationPickerRow(parts: ConversationPickerRowParts): ReactNode {
  return (
    <div aria-current={parts.current} className={lookOf(parts.current)}>
      <AgentIcon name="lock" size={13} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium text-foreground">{parts.title}</span>
        {parts.detail !== "" && <span className="truncate text-[12px]">{parts.detail}</span>}
      </span>
    </div>
  );
}
