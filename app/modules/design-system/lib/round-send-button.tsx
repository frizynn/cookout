import { ArrowUpIcon } from "./arrow-up-icon.tsx";
import { ROUND_BUTTON } from "./round-button-look.ts";
import type { ReactNode } from "react";

interface RoundSendButtonParts {
  readonly label: string;
  readonly disabled: boolean;
}

export function RoundSendButton(parts: RoundSendButtonParts): ReactNode {
  return (
    <button
      aria-label={parts.label}
      className={`${ROUND_BUTTON} bg-foreground text-background hover:opacity-90 disabled:opacity-30`}
      disabled={parts.disabled}
      title={parts.label}
      type="submit"
    >
      <ArrowUpIcon />
    </button>
  );
}
