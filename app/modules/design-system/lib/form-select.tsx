import type { ReactNode } from "react";

interface FormSelectChoice {
  readonly value: string;
  readonly label: string;
}

interface FormSelectParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly choices: readonly FormSelectChoice[];
}

export function FormSelect(parts: FormSelectParts): ReactNode {
  return (
    <label className="flex flex-col gap-[4px] text-[12.5px] text-muted-foreground">
      {parts.label}
      <select
        className="rounded-[8px] border bg-background px-[10px] py-[7px] text-[14px] text-foreground max-md:text-[16px]"
        defaultValue={parts.value}
        name={parts.name}
      >
        {parts.choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
    </label>
  );
}
