import { useCallback, useMemo } from "react";
import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { Tooltip } from "./tooltip.tsx";

interface AgentSectionButtonParts {
  readonly icon: AgentIconName;
  readonly label: string;
  readonly value: string;
  readonly pressed: boolean;
  readonly named?: boolean;
  readonly onPress: (value: string) => void;
}

function lookOf(pressed: boolean): string {
  const shape =
    "inline-flex h-[32px] min-w-[32px] shrink-0 items-center justify-center gap-[6px] rounded-[8px] border text-[13px] font-medium transition-[background-color,color,scale] duration-150 ease-out enabled:active:scale-[0.96] max-md:h-[44px] max-md:min-w-[44px]";
  if (pressed) {
    return `${shape} border-border bg-tint px-[8px] text-foreground`;
  }
  return `${shape} border-transparent text-muted-foreground hover:bg-hover hover:text-foreground`;
}

export function AgentSectionButton(parts: AgentSectionButtonParts): ReactNode {
  const { label, onPress, value } = parts;
  const lines = useMemo(() => [label], [label]);
  const handleClick = useCallback(() => {
    onPress(value);
  }, [onPress, value]);
  return (
    <Tooltip lines={lines}>
      <button
        aria-label={label}
        aria-pressed={parts.pressed}
        className={lookOf(parts.pressed)}
        onClick={handleClick}
        type="button"
      >
        <AgentIcon name={parts.icon} />
        {parts.named === true && parts.pressed && <span>{label}</span>}
      </button>
    </Tooltip>
  );
}
