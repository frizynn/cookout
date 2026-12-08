import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";

type PanelButtonTone = "primary" | "secondary" | "danger" | "quiet";

interface PanelButtonParts {
  readonly icon: AgentIconName;
  readonly label: string;
  readonly tone: PanelButtonTone;
  readonly onClick: () => void;
  readonly disabled?: boolean;
  readonly iconOnly?: boolean;
}

const SHAPE =
  "inline-flex h-[32px] shrink-0 items-center justify-center gap-[6px] rounded-[9px] border text-[13px] font-medium whitespace-nowrap transition-transform duration-100 ease-out active:scale-[0.97] disabled:opacity-50 max-md:h-[40px] max-md:text-[14px] motion-reduce:transition-none";

const TONES: Readonly<Record<PanelButtonTone, string>> = {
  danger: "border-border text-destructive hover:bg-destructive/10",
  primary: "border-strong bg-strong text-strong-ink hover:opacity-90",
  quiet: "border-transparent text-muted-foreground hover:bg-hover hover:text-foreground",
  secondary: "border-border bg-raised text-foreground hover:bg-hover",
};

function lookOf(tone: PanelButtonTone, iconOnly: boolean): string {
  if (iconOnly) {
    return `${SHAPE} ${TONES[tone]} w-[32px] max-md:w-[40px]`;
  }
  return `${SHAPE} ${TONES[tone]} pr-[12px] pl-[10px]`;
}

export function PanelButton(parts: PanelButtonParts): ReactNode {
  const iconOnly = parts.iconOnly === true;
  const handleClick = parts.onClick;
  return (
    <button
      aria-label={parts.label}
      className={lookOf(parts.tone, iconOnly)}
      disabled={parts.disabled}
      onClick={handleClick}
      title={parts.label}
      type="button"
    >
      <AgentIcon name={parts.icon} size={15} />
      {!iconOnly && parts.label}
    </button>
  );
}
