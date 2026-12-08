import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface AgentPanelHeadParts {
  readonly title: string;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children?: ReactNode;
}

export function AgentPanelHead(parts: AgentPanelHeadParts): ReactNode {
  const handleClose = parts.onClose;
  return (
    <div className="flex min-h-[48px] shrink-0 items-center gap-[8px] border-b pr-[8px] pl-[16px] max-md:gap-[4px] max-md:py-[4px] max-md:pl-[8px]">
      <h2 className="min-w-0 flex-1 truncate text-[13.5px] font-semibold max-md:hidden">{parts.title}</h2>
      <nav aria-label={parts.title} className="flex min-w-0 flex-1 items-center gap-[2px] md:hidden">
        {parts.children}
      </nav>
      <button
        aria-label={parts.closeLabel}
        className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[8px] text-muted-foreground hover:bg-hover hover:text-foreground max-md:h-[44px] max-md:w-[44px]"
        onClick={handleClose}
        type="button"
      >
        <AgentIcon name="close" />
      </button>
    </div>
  );
}
