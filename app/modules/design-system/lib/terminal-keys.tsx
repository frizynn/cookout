import type { MouseEvent, ReactNode } from "react";
import { useCallback } from "react";

interface TerminalKey {
  readonly value: string;
  readonly label: string;
  readonly name: string;
}

interface TerminalKeysParts {
  readonly label: string;
  readonly keys: readonly TerminalKey[];
  readonly onPress: (value: string) => void;
}

export function TerminalKeys(parts: TerminalKeysParts): ReactNode {
  const { onPress } = parts;
  const handlePress = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onPress(event.currentTarget.value);
    },
    [onPress],
  );
  return (
    <div
      aria-label={parts.label}
      className="flex shrink-0 gap-[6px] overflow-x-auto border-t border-white/10 px-[8px] py-[6px] md:hidden"
      role="toolbar"
    >
      {parts.keys.map((key) => (
        <button
          aria-label={key.name}
          className="min-w-[40px] shrink-0 rounded-[8px] bg-white/10 px-[10px] py-[8px] font-mono text-[13px] text-[#d6d9df] active:bg-white/20"
          key={key.value}
          onClick={handlePress}
          type="button"
          value={key.value}
        >
          {key.label}
        </button>
      ))}
    </div>
  );
}
