import { FormRadio } from "./form-radio.tsx";
import type { ReactNode } from "react";

interface FormRadiosChoice {
  readonly value: string;
  readonly label: string;
  readonly hint: string;
}

interface FormRadiosParts {
  readonly name: string;
  readonly label: string;
  readonly choices: readonly FormRadiosChoice[];
}

export function FormRadios(parts: FormRadiosParts): ReactNode {
  const { name } = parts;
  return (
    <fieldset className="flex flex-col gap-[6px]">
      <legend className="mb-[6px] text-[14px] font-medium text-foreground">{parts.label}</legend>
      {parts.choices.map((choice) => (
        <FormRadio hint={choice.hint} key={choice.value} label={choice.label} name={name} value={choice.value} />
      ))}
    </fieldset>
  );
}
