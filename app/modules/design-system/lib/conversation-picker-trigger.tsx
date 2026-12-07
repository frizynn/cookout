import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { Trigger } from "@radix-ui/react-popover";

interface ConversationPickerTriggerParts {
  readonly label: string;
  readonly current: string;
}

export function ConversationPickerTrigger(parts: ConversationPickerTriggerParts): ReactNode {
  return (
    <Trigger asChild>
      <button
        aria-label={`${parts.label}: ${parts.current}`}
        className="inline-flex h-[30px] min-w-0 shrink items-center gap-[6px] rounded-[8px] border bg-background px-[10px] text-[13px] font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-hover enabled:active:scale-[0.96] data-[state=open]:bg-hover max-md:h-[36px]"
        type="button"
      >
        <AgentIcon name="lock" size={13} />
        <span className="truncate max-md:hidden">{parts.current}</span>
        <AgentIcon name="chevron" size={14} />
      </button>
    </Trigger>
  );
}
