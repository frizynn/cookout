import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface TerminalTabParts {
  readonly label: string;
  readonly closeLabel: string;
  readonly value: string;
  readonly current: boolean;
  readonly onPress: (value: string) => void;
  readonly onClose: (value: string) => void;
}

function lookOf(current: boolean): string {
  const shape =
    "group flex h-[26px] max-w-[160px] shrink-0 items-center gap-[4px] rounded-[6px] pr-[2px] pl-[8px] text-[12px]";
  if (current) {
    return `${shape} bg-tint text-foreground`;
  }
  return `${shape} text-muted-foreground hover:bg-hover`;
}

export function TerminalTab(parts: TerminalTabParts): ReactNode {
  const { onClose, onPress, value } = parts;
  const handlePress = useCallback(() => {
    onPress(value);
  }, [onPress, value]);
  const handleClose = useCallback(() => {
    onClose(value);
  }, [onClose, value]);
  return (
    <span className={lookOf(parts.current)}>
      <button
        aria-pressed={parts.current}
        className="flex min-w-0 items-center gap-[6px]"
        onClick={handlePress}
        type="button"
      >
        <AgentIcon name="terminal" size={13} />
        <span className="truncate">{parts.label}</span>
      </button>
      <button
        aria-label={parts.closeLabel}
        className="grid h-[20px] w-[20px] place-items-center rounded-[4px] opacity-60 hover:bg-hover hover:opacity-100"
        onClick={handleClose}
        type="button"
      >
        <AgentIcon name="close" size={12} />
      </button>
    </span>
  );
}
