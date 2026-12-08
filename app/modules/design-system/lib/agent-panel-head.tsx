import { PanelHideButton } from "./panel-hide-button.tsx";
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
    <div
      className="flex shrink-0 items-center gap-[8px] border-b pr-[8px] pl-[10px] max-md:min-h-[48px] max-md:gap-[4px] max-md:py-[4px] max-md:pl-[8px] md:h-[56px] md:pr-[16px]"
      data-panel-head=""
    >
      <h2 className="sr-only">{parts.title}</h2>
      <nav aria-label={parts.title} className="flex min-w-0 flex-1 items-center gap-[2px] max-md:justify-between">
        {parts.children}
      </nav>
      <PanelHideButton label={parts.closeLabel} onPress={handleClose} />
    </div>
  );
}
