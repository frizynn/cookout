import { useCallback, useId } from "react";
import type { ReactNode } from "react";
import type { SwitchFieldParts } from "./parts.ts";

function trackStyle(on: boolean): string {
  if (on) {
    return "bg-strong";
  }
  return "bg-switch-off";
}

function knobStyle(on: boolean): string {
  if (on) {
    return "translate-x-[14px] bg-strong-ink";
  }
  return "translate-x-0 bg-white";
}

export function SwitchField(parts: SwitchFieldParts): ReactNode {
  const { on, onTurn, value } = parts;
  const control = useId();
  const label = `${control}-label`;
  const hint = `${control}-hint`;
  const handleClick = useCallback(() => {
    onTurn(value, !on);
  }, [on, onTurn, value]);
  return (
    <div className="flex items-center justify-between gap-[10px]">
      <span className="flex min-w-0 flex-col">
        <label className="text-[14px] leading-[1.4]" htmlFor={control} id={label}>
          {parts.label}
        </label>
        <span className="text-[12px] leading-[1.4] text-faint" id={hint}>
          {parts.hint}
        </span>
      </span>
      <button
        aria-checked={on}
        aria-describedby={hint}
        aria-labelledby={label}
        className={`relative h-[20px] w-[34px] shrink-0 rounded-full transition-colors focus-visible:ring-1 focus-visible:outline-none ${trackStyle(on)}`}
        id={control}
        onClick={handleClick}
        role="switch"
        type="button"
      >
        <span
          className={`absolute top-[3px] left-[3px] size-[14px] rounded-full transition-transform ${knobStyle(on)}`}
        />
      </button>
    </div>
  );
}
