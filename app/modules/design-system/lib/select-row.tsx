import type { AgentIconName } from "./agent-icon.tsx";
import { InfoButton } from "./info-button.tsx";
import type { ReactNode } from "react";
import { RowIcon } from "./row-icon.tsx";
import { SelectBox } from "./select-box.tsx";

interface SelectRowChoice {
  readonly value: string;
  readonly label: string;
}

interface SelectRowParts {
  readonly name: string;
  readonly label: string;
  readonly info: string;
  readonly icon: AgentIconName;
  readonly value: string;
  readonly choices: readonly SelectRowChoice[];
}

export function SelectRow(parts: SelectRowParts): ReactNode {
  return (
    <div className="flex min-h-[52px] items-center gap-[12px] px-[10px] py-[8px]">
      <RowIcon icon={parts.icon} />
      <span className="flex min-w-0 flex-1 items-center gap-[4px] truncate text-[13.5px] font-medium">
        {parts.label}
        <InfoButton label={parts.label} text={parts.info} />
      </span>
      <SelectBox choices={parts.choices} label={parts.label} name={parts.name} value={parts.value} />
    </div>
  );
}
