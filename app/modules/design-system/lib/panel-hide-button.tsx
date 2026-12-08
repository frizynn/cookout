import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface PanelHideButtonParts {
  readonly label: string;
  readonly onPress: () => void;
}

export function PanelHideButton(parts: PanelHideButtonParts): ReactNode {
  const handleClick = parts.onPress;
  return (
    <button
      aria-label={parts.label}
      className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[8px] text-muted-foreground hover:bg-hover hover:text-foreground max-md:h-[44px] max-md:w-[44px]"
      onClick={handleClick}
      title={parts.label}
      type="button"
    >
      <span className="inline-flex max-md:hidden">
        <AgentIcon name="panel" />
      </span>
      <span className="inline-flex md:hidden">
        <AgentIcon name="close" />
      </span>
    </button>
  );
}
