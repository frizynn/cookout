import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { Trigger } from "@radix-ui/react-popover";

interface PanelEmptyMenuTriggerParts {
  readonly icon: AgentIconName;
  readonly label: string;
}

export function PanelEmptyMenuTrigger(parts: PanelEmptyMenuTriggerParts): ReactNode {
  return (
    <Trigger asChild>
      <button
        className="flex h-[36px] w-full items-center gap-[10px] rounded-[8px] px-[10px] text-left text-[14px] text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-hover active:scale-[0.98] data-[state=open]:bg-hover [&>svg]:text-muted-foreground"
        type="button"
      >
        <AgentIcon name={parts.icon} />
        <span className="min-w-0 flex-1 truncate">{parts.label}</span>
      </button>
    </Trigger>
  );
}
