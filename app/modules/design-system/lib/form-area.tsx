import type { ReactNode } from "react";

interface FormAreaParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly rows: number;
  readonly mono?: boolean;
}

function lookOf(mono: boolean): string {
  const shape =
    "resize-y rounded-[8px] border bg-background px-[10px] py-[7px] text-[14px] leading-[1.5] text-foreground max-md:text-[16px]";
  if (mono) {
    return `${shape} font-mono text-[12.5px]`;
  }
  return shape;
}

export function FormArea(parts: FormAreaParts): ReactNode {
  return (
    <label className="flex flex-col gap-[4px] text-[12.5px] text-muted-foreground">
      {parts.label}
      <textarea
        className={lookOf(parts.mono === true)}
        defaultValue={parts.value}
        name={parts.name}
        rows={parts.rows}
      />
    </label>
  );
}
