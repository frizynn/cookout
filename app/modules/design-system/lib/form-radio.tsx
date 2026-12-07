import type { ReactNode } from "react";

interface FormRadioParts {
  readonly name: string;
  readonly value: string;
  readonly label: string;
  readonly hint: string;
}

export function FormRadio(parts: FormRadioParts): ReactNode {
  return (
    <label className="flex items-start gap-[10px] text-[14px] text-foreground">
      <input className="mt-[3px] h-4 w-4 accent-foreground" name={parts.name} type="radio" value={parts.value} />
      <span className="flex flex-col">
        {parts.label}
        <span className="text-[12px] text-faint">{parts.hint}</span>
      </span>
    </label>
  );
}
