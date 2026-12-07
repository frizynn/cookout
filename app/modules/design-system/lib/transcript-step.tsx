import type { ReactNode } from "react";
import { StepDetails } from "./step-details.tsx";
import { StepLine } from "./step-line.tsx";
import type { StepLineParts } from "./step-parts.ts";
import { StepSummary } from "./step-summary.tsx";

const ROW =
  "flex min-h-[28px] min-w-0 items-center gap-[8px] rounded-[6px] px-[6px] py-[3px] text-[13px] leading-[1.4] max-md:min-h-[40px]";

interface TranscriptStepParts extends StepLineParts {
  readonly input: string;
  readonly output: string;
  readonly inputLabel: string;
  readonly outputLabel: string;
}

export function TranscriptStep(parts: TranscriptStepParts): ReactNode {
  if (parts.input === "" && parts.output === "") {
    return (
      <li className={ROW}>
        <StepLine
          icon={parts.icon}
          state={parts.state}
          stateLabel={parts.stateLabel}
          summary={parts.summary}
          title={parts.title}
        />
      </li>
    );
  }
  return (
    <li>
      <details className="group/step min-w-0" data-step="">
        <StepSummary
          icon={parts.icon}
          look={ROW}
          state={parts.state}
          stateLabel={parts.stateLabel}
          summary={parts.summary}
          title={parts.title}
        />
        <StepDetails
          input={parts.input}
          inputLabel={parts.inputLabel}
          output={parts.output}
          outputLabel={parts.outputLabel}
        />
      </details>
    </li>
  );
}
