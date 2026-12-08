import { useCallback, useMemo } from "react";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { SectionIcon } from "./agent-section-icon.tsx";
import { Tooltip } from "./tooltip.tsx";

interface AgentSectionButtonParts {
  readonly icon: AgentIconName;
  readonly phoneIcon?: AgentIconName;
  readonly label: string;
  readonly value: string;
  readonly pressed: boolean;
  readonly named?: boolean;
  readonly onPress: (value: string) => void;
}

const SHAPE =
  "inline-flex h-[32px] min-w-[32px] shrink-0 items-center justify-center gap-[6px] rounded-[8px] border text-[13px] font-medium transition-[background-color,color,scale] duration-150 ease-out enabled:active:scale-[0.96] max-md:h-[44px] max-md:min-w-[44px]";

const TAB =
  "max-md:h-[52px] max-md:min-w-0 max-md:flex-1 max-md:flex-col max-md:gap-[3px] max-md:px-[2px] max-md:text-[11px]";

function lookOf(pressed: boolean, named: boolean): string {
  let shape = SHAPE;
  if (named) {
    shape = `${SHAPE} ${TAB}`;
  }
  if (pressed) {
    return `${shape} border-border bg-tint px-[8px] text-foreground`;
  }
  return `${shape} border-transparent text-muted-foreground hover:bg-hover hover:text-foreground`;
}

function labelLook(pressed: boolean): string {
  if (pressed) {
    return "max-w-full truncate";
  }
  return "max-w-full truncate md:hidden";
}

export function AgentSectionButton(parts: AgentSectionButtonParts): ReactNode {
  const { label, onPress, value } = parts;
  const named = parts.named === true;
  const lines = useMemo(() => [label], [label]);
  const handleClick = useCallback(() => {
    onPress(value);
  }, [onPress, value]);
  return (
    <Tooltip lines={lines}>
      <button
        aria-label={label}
        aria-pressed={parts.pressed}
        className={lookOf(parts.pressed, named)}
        onClick={handleClick}
        type="button"
      >
        <SectionIcon icon={parts.icon} phoneIcon={parts.phoneIcon ?? null} />
        {named && <span className={labelLook(parts.pressed)}>{label}</span>}
      </button>
    </Tooltip>
  );
}
