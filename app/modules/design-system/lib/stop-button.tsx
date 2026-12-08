import { ROUND_BUTTON } from "./round-button-look.ts";
import type { ReactNode } from "react";

interface StopButtonParts {
  readonly label: string;
  readonly onStop: () => void;
}

export function StopButton(parts: StopButtonParts): ReactNode {
  const handleStop = parts.onStop;
  return (
    <button
      aria-label={parts.label}
      className={`${ROUND_BUTTON} border bg-background text-foreground hover:bg-hover`}
      onClick={handleStop}
      title={parts.label}
      type="button"
    >
      <span aria-hidden="true" className="size-[10px] rounded-[2px] bg-current" />
    </button>
  );
}
