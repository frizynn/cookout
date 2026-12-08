import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

const SLASH = "/";

interface PanelBackParts {
  readonly back: string;
  readonly title: string;
  readonly onBack: () => void;
  readonly children?: ReactNode;
}

export function PanelBack(parts: PanelBackParts): ReactNode {
  const handleBack = parts.onBack;
  return (
    <div className="-mx-[8px] flex min-h-[44px] items-center gap-[4px]">
      <button
        className="inline-flex h-[36px] shrink-0 items-center gap-[2px] rounded-[8px] pr-[8px] pl-[4px] text-[13px] text-muted-foreground transition-transform duration-100 ease-out hover:bg-hover hover:text-foreground active:scale-[0.97] max-md:h-[44px]"
        onClick={handleBack}
        type="button"
      >
        <AgentIcon name="back" />
        {parts.back}
      </button>
      <span aria-hidden="true" className="text-faint">
        {SLASH}
      </span>
      <h3 className="min-w-0 flex-1 truncate px-[4px] font-mono text-[13px] font-medium">{parts.title}</h3>
      {parts.children}
    </div>
  );
}
