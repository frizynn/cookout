import type { ReactNode } from "react";
import { StepIcon } from "./step-icon.tsx";
import { StepLine } from "./step-line.tsx";
import type { StepLineParts } from "./step-parts.ts";

interface StepSummaryParts extends StepLineParts {
  readonly look: string;
}

export function StepSummary(parts: StepSummaryParts): ReactNode {
  return (
    <summary className={`${parts.look} cursor-pointer list-none hover:bg-hover [&::-webkit-details-marker]:hidden`}>
      <StepLine
        icon={parts.icon}
        state={parts.state}
        stateLabel={parts.stateLabel}
        summary={parts.summary}
        title={parts.title}
      />
      <StepIcon name="open" />
    </summary>
  );
}
