import type { ReactNode } from "react";
import { StepDetail } from "./step-detail.tsx";

interface StepDetailsParts {
  readonly input: string;
  readonly output: string;
  readonly inputLabel: string;
  readonly outputLabel: string;
}

export function StepDetails(parts: StepDetailsParts): ReactNode {
  return (
    <div className="mt-[4px] mb-[8px] ml-[29px] flex min-w-0 flex-col gap-[8px] pr-[6px] max-md:ml-[6px]">
      <StepDetail label={parts.inputLabel} text={parts.input} />
      <StepDetail label={parts.outputLabel} text={parts.output} />
    </div>
  );
}
