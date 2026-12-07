import type { ReactNode } from "react";
import type { StepIconName } from "./step-icon.tsx";
import type { StepMark } from "./step-parts.ts";
import { StepsSummary } from "./steps-summary.tsx";

interface TranscriptStepsParts {
  readonly label: string;
  readonly count: number;
  readonly names: string;
  readonly icons: readonly StepIconName[];
  readonly state: StepMark;
  readonly stateLabel: string;
  readonly children: ReactNode;
}

const ROW = "flex min-w-0 flex-col px-[12px] py-[1px] max-md:px-[6px]";
const ONE = 1;

export function TranscriptSteps(parts: TranscriptStepsParts): ReactNode {
  if (parts.count === ONE) {
    return (
      <li className={ROW}>
        <ol aria-label={parts.label}>{parts.children}</ol>
      </li>
    );
  }
  return (
    <li className={ROW}>
      <details className="group/steps min-w-0" data-steps="">
        <StepsSummary
          icons={parts.icons}
          label={parts.label}
          names={parts.names}
          state={parts.state}
          stateLabel={parts.stateLabel}
        />
        <ol aria-label={parts.label} className="mt-[2px] ml-[13px] border-l pl-[8px]">
          {parts.children}
        </ol>
      </details>
    </li>
  );
}
