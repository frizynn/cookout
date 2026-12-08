import { AgentIcon } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface SelectBoxChoice {
  readonly value: string;
  readonly label: string;
}

interface SelectBoxParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly choices: readonly SelectBoxChoice[];
}

const SELECT =
  "h-[32px] w-full max-w-[160px] cursor-pointer appearance-none truncate rounded-[8px] border bg-background pr-[28px] pl-[10px] text-[13px] text-foreground hover:bg-hover focus-visible:ring-2 focus-visible:ring-link focus-visible:outline-none max-md:h-[40px] max-md:text-[16px]";

export function SelectBox(parts: SelectBoxParts): ReactNode {
  return (
    <span className="relative flex min-w-0 shrink items-center [&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:right-[8px] [&>svg]:text-muted-foreground">
      <select aria-label={parts.label} className={SELECT} defaultValue={parts.value} name={parts.name}>
        {parts.choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
      <AgentIcon name="chevron" size={14} />
    </span>
  );
}
