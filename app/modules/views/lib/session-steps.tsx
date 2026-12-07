import type { SessionStep, StepRun, StepState } from "./session-items.ts";
import { TranscriptStep, TranscriptSteps } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { StepIconName } from "../../design-system/layout.tsx";
import { useStepSpan } from "./use-step-span.ts";

const TEXT = {
  count: (count: number) => `${String(count)} steps`,
  input: "Input",
  more: "…",
  one: "1 step",
  output: "Output",
  states: { done: "", error: "Failed", ok: "", running: "Running" },
} as const;

const ICONS = 4;
const NAMES = 3;
const ONE = 1;
const SEPARATOR = ", ";
const START = 0;

function labelOf(count: number, span: string | null): string {
  if (span !== null) {
    return span;
  }
  if (count === ONE) {
    return TEXT.one;
  }
  return TEXT.count(count);
}

function namesOf(steps: readonly SessionStep[]): string {
  const names = [...new Set(steps.map((step) => step.title))];
  if (names.length > NAMES) {
    return `${names.slice(START, NAMES).join(SEPARATOR)}${SEPARATOR}${TEXT.more}`;
  }
  return names.join(SEPARATOR);
}

function iconsOf(steps: readonly SessionStep[]): readonly StepIconName[] {
  return [...new Set(steps.map((step) => step.kind))].slice(START, ICONS);
}

function stateLabel(state: StepState): string {
  return TEXT.states[state];
}

interface SessionStepsProps {
  readonly run: StepRun;
}

export function SessionSteps(props: SessionStepsProps): ReactNode {
  const { run } = props;
  const { steps } = run;
  const span = useStepSpan(run);
  return (
    <TranscriptSteps
      count={steps.length}
      icons={iconsOf(steps)}
      label={labelOf(steps.length, span)}
      names={namesOf(steps)}
      state={run.state}
      stateLabel={stateLabel(run.state)}
    >
      {steps.map((step) => (
        <TranscriptStep
          icon={step.kind}
          input={step.input}
          inputLabel={TEXT.input}
          key={step.id}
          output={step.output}
          outputLabel={TEXT.output}
          state={step.state}
          stateLabel={stateLabel(step.state)}
          summary={step.summary}
          title={step.title}
        />
      ))}
    </TranscriptSteps>
  );
}
