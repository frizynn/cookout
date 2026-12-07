import { AgentIcon } from "./agent-icon.tsx";
import { Close } from "@radix-ui/react-popover";
import type { ReactNode } from "react";

interface FootMenuItemParts {
  readonly label: string;
  readonly detail: string;
  readonly current: boolean;
  readonly onPick: () => void;
}

export function FootMenuItem(parts: FootMenuItemParts): ReactNode {
  const handlePick = parts.onPick;
  return (
    <Close asChild>
      <button
        aria-current={parts.current}
        className="flex min-h-[32px] w-full items-center gap-[8px] rounded-[8px] px-[8px] py-[4px] text-left transition-[background-color,scale] duration-150 ease-out hover:bg-hover active:scale-[0.98] aria-[current=true]:font-medium max-md:min-h-[40px]"
        onClick={handlePick}
        type="button"
      >
        <span className="shrink-0 text-foreground">{parts.label}</span>
        <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">{parts.detail}</span>
        {parts.current && <AgentIcon name="check" size={14} />}
      </button>
    </Close>
  );
}
