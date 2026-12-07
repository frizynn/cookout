import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import { DotsIcon } from "./dots-icon.tsx";
import type { ReactNode } from "react";
import { Trigger } from "@radix-ui/react-popover";

interface HeaderPopoverTriggerParts {
  readonly label: string;
  readonly icon: AgentIconName | null;
}

export function HeaderPopoverTrigger(parts: HeaderPopoverTriggerParts): ReactNode {
  return (
    <Trigger asChild>
      <button
        aria-label={parts.label}
        className="inline-flex size-8 items-center max-md:size-9! max-md:px-0! justify-center rounded-[8px] text-muted-foreground hover:bg-hover hover:text-foreground data-[state=open]:bg-hover data-[state=open]:text-foreground"
        title={parts.label}
        type="button"
      >
        {parts.icon === null && <DotsIcon />}
        {parts.icon !== null && <AgentIcon name={parts.icon} />}
      </button>
    </Trigger>
  );
}
