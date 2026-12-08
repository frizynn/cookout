import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface PanelEmptyRowParts {
  readonly icon: AgentIconName;
  readonly label: string;
  readonly keys: string;
  readonly value: string;
  readonly onPress: (value: string) => void;
}

export function PanelEmptyRow(parts: PanelEmptyRowParts): ReactNode {
  const { onPress, value } = parts;
  const handleClick = useCallback(() => {
    onPress(value);
  }, [onPress, value]);
  return (
    <li>
      <button
        className="flex h-[36px] w-full items-center gap-[10px] rounded-[8px] px-[10px] text-left text-[14px] text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-hover active:scale-[0.98] max-md:h-[48px] max-md:gap-[12px] max-md:px-[12px] max-md:text-[15px] [&>svg]:text-muted-foreground"
        onClick={handleClick}
        type="button"
      >
        <AgentIcon name={parts.icon} />
        <span className="min-w-0 flex-1 truncate">{parts.label}</span>
        <kbd className="font-mono text-[12px] text-faint max-md:hidden">{parts.keys}</kbd>
      </button>
    </li>
  );
}
