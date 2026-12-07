import type { ReactNode } from "react";

interface FormToggleParts {
  readonly name: string;
  readonly label: string;
  readonly hint: string;
  readonly on: boolean;
}

export function FormToggle(parts: FormToggleParts): ReactNode {
  return (
    <label className="flex items-start gap-[10px] text-[14px] text-foreground">
      <input name={parts.name} type="hidden" value="no" />
      <input
        className="mt-[3px] h-4 w-4 accent-foreground"
        defaultChecked={parts.on}
        name={parts.name}
        type="checkbox"
        value="yes"
      />
      <span className="flex flex-col">
        {parts.label}
        <span className="text-[12px] text-faint">{parts.hint}</span>
      </span>
    </label>
  );
}
