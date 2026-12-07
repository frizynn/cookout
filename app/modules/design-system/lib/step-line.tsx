import type { ReactNode } from "react";
import { StepIcon } from "./step-icon.tsx";
import type { StepLineParts } from "./step-parts.ts";

export function StepLine(parts: StepLineParts): ReactNode {
  return (
    <>
      <StepIcon name={parts.icon} />
      <span className="shrink-0 font-medium text-foreground/80">{parts.title}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground" title={parts.summary}>
        {parts.summary}
      </span>
      {parts.state === "running" && <StepIcon name="running" />}
      {parts.state === "error" && <StepIcon name="failed" />}
      {parts.stateLabel !== "" && <span className="sr-only">{parts.stateLabel}</span>}
    </>
  );
}
