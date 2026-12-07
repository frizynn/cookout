import type { ReactNode } from "react";

interface FormSegmentParts {
  readonly name: string;
  readonly value: string;
  readonly label: string;
  readonly checked: boolean;
}

export function FormSegment(parts: FormSegmentParts): ReactNode {
  return (
    <label className="relative flex min-w-0">
      <input
        className="peer sr-only"
        defaultChecked={parts.checked}
        name={parts.name}
        type="radio"
        value={parts.value}
      />
      <span className="flex-1 cursor-pointer truncate rounded-[7px] px-[10px] py-[6px] text-center text-[13px] text-muted-foreground peer-checked:bg-background peer-checked:font-medium peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-ring hover:text-foreground">
        {parts.label}
      </span>
    </label>
  );
}
