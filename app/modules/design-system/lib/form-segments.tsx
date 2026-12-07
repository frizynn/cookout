import { FormSegment } from "./form-segment.tsx";
import type { ReactNode } from "react";

interface FormSegmentsChoice {
  readonly value: string;
  readonly label: string;
}

interface FormSegmentsParts {
  readonly name: string;
  readonly label: string;
  readonly hint: string;
  readonly value: string;
  readonly choices: readonly FormSegmentsChoice[];
}

export function FormSegments(parts: FormSegmentsParts): ReactNode {
  const { name, value } = parts;
  return (
    <fieldset className="flex flex-col gap-[6px]">
      <legend className="mb-[6px] text-[12.5px] text-muted-foreground">{parts.label}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-[2px] rounded-[9px] bg-tint p-[3px]">
        {parts.choices.map((choice) => (
          <FormSegment
            checked={choice.value === value}
            key={choice.value}
            label={choice.label}
            name={name}
            value={choice.value}
          />
        ))}
      </div>
      <p className="text-[12px] text-muted-foreground">{parts.hint}</p>
    </fieldset>
  );
}
