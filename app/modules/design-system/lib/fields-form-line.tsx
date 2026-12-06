import type { ReactNode } from "react";

interface FieldsFormLineParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly required: boolean;
}

export function FieldsFormLine(parts: FieldsFormLineParts): ReactNode {
  return (
    <label className="flex flex-col gap-[4px] text-[12.5px] text-muted-foreground">
      {parts.label}
      <input
        className="rounded-[8px] border bg-background px-[10px] py-[7px] text-[14px] text-foreground max-md:text-[16px]"
        defaultValue={parts.value}
        name={parts.name}
        required={parts.required}
      />
    </label>
  );
}
