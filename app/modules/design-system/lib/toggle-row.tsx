import type { AgentIconName } from "./agent-icon.tsx";
import { HOVER_ROW } from "./hover-look.ts";
import type { ReactNode } from "react";
import { RowIcon } from "./row-icon.tsx";
import { RowText } from "./row-text.tsx";
import { SwitchMark } from "./switch-mark.tsx";
import { useCallback } from "react";

interface ToggleRowParts {
  readonly value: string;
  readonly title: string;
  readonly detail: string;
  readonly icon: AgentIconName;
  readonly on: boolean;
  readonly busy: boolean;
  readonly onTurn: (value: string, on: boolean) => void;
  readonly children?: ReactNode;
}

export function ToggleRow(parts: ToggleRowParts): ReactNode {
  const { on, onTurn, value } = parts;
  const handleChange = useCallback(() => {
    onTurn(value, !on);
  }, [on, onTurn, value]);
  return (
    <div className={`group flex min-h-[52px] items-center gap-[12px] rounded-[10px] px-[10px] py-[8px] ${HOVER_ROW}`}>
      <RowIcon icon={parts.icon} />
      <RowText detail={parts.detail} title={parts.title} />
      <span className="flex shrink-0 items-center gap-[2px] opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 max-md:opacity-100">
        {parts.children}
      </span>
      <label className="flex h-[40px] shrink-0 cursor-pointer items-center">
        <input
          aria-checked={on}
          aria-label={parts.title}
          checked={on}
          className="peer sr-only"
          disabled={parts.busy}
          onChange={handleChange}
          role="switch"
          type="checkbox"
        />
        <SwitchMark />
      </label>
    </div>
  );
}
