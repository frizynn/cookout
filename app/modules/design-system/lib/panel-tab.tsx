import { useCallback, useMemo } from "react";
import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { Tooltip } from "./tooltip.tsx";

interface PanelTabParts {
  readonly icon: AgentIconName;
  readonly label: string;
  readonly value: string;
  readonly count: number | null;
  readonly pressed: boolean;
  readonly onPress: (value: string) => void;
}

const SHAPE =
  "inline-flex h-[32px] min-w-[32px] shrink-0 items-center justify-center gap-[6px] rounded-[8px] text-[13px] font-medium transition-transform duration-100 ease-out active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-link focus-visible:outline-none max-md:h-[44px] max-md:min-w-[44px] motion-reduce:transition-none";

function lookOf(pressed: boolean): string {
  if (pressed) {
    return `${SHAPE} bg-tint pr-[10px] pl-[8px] text-foreground`;
  }
  return `${SHAPE} text-muted-foreground hover:bg-hover hover:text-foreground`;
}

export function PanelTab(parts: PanelTabParts): ReactNode {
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
        {parts.pressed && <span aria-hidden="true">{label}</span>}
        {parts.pressed && parts.count !== null && (
          <span
            aria-hidden="true"
            className="rounded-[5px] bg-count px-[5px] text-[11px] text-muted-foreground tabular-nums"
          >
            {parts.count}
          </span>
        )}
      </button>
    </Tooltip>
  );
}
