import type { ReactNode } from "react";
import { StepIcon } from "./step-icon.tsx";
import type { StepIconName } from "./step-icon.tsx";

interface StepIconsParts {
  readonly icons: readonly StepIconName[];
}

export function StepIcons(parts: StepIconsParts): ReactNode {
  return (
    <span className="flex shrink-0 items-center gap-[3px]">
      {parts.icons.map((icon) => (
        <StepIcon key={icon} name={icon} />
      ))}
    </span>
  );
}
