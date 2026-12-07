import type { StepIconName } from "./step-icon.tsx";

type StepMark = "running" | "ok" | "error" | "done";

interface StepLineParts {
  readonly icon: StepIconName;
  readonly title: string;
  readonly summary: string;
  readonly state: StepMark;
  readonly stateLabel: string;
}

export type { StepLineParts, StepMark };
