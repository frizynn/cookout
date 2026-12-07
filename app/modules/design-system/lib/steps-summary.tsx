import type { ReactNode } from "react";
import { StepIcon } from "./step-icon.tsx";
import type { StepIconName } from "./step-icon.tsx";
import { StepIcons } from "./step-icons.tsx";
import type { StepMark } from "./step-parts.ts";

interface StepsSummaryParts {
  readonly label: string;
  readonly names: string;
  readonly icons: readonly StepIconName[];
  readonly state: StepMark;
  readonly stateLabel: string;
}

export function StepsSummary(parts: StepsSummaryParts): ReactNode {
  return (
    <summary className="flex min-h-[28px] min-w-0 cursor-pointer list-none items-center gap-[8px] rounded-[6px] px-[6px] py-[3px] text-[13px] leading-[1.4] hover:bg-hover max-md:min-h-[40px] [&::-webkit-details-marker]:hidden">
      <StepIcons icons={parts.icons} />
      <span className="shrink-0 font-medium text-foreground/80">{parts.label}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{parts.names}</span>
      {parts.state === "running" && <StepIcon name="running" />}
      {parts.state === "error" && <StepIcon name="failed" />}
      {parts.stateLabel !== "" && <span className="sr-only">{parts.stateLabel}</span>}
      <StepIcon name="fold" />
    </summary>
  );
}
