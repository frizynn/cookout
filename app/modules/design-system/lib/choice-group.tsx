import { ChoiceButton } from "./choice-button.tsx";
import type { ChoiceGroupParts } from "./parts.ts";
import type { ReactNode } from "react";

export function ChoiceGroup(parts: ChoiceGroupParts): ReactNode {
  const handleChoose = parts.onChoose;
  return (
    <div
      aria-label={parts.label}
      className="flex min-w-0 gap-[2px] rounded-[10px] border bg-raised p-[3px] max-md:flex-auto"
      role="radiogroup"
    >
      {parts.choices.map((choice) => (
        <ChoiceButton
          chosen={parts.value === choice.value}
          key={choice.value}
          label={choice.label}
          name={parts.label}
          onChoose={handleChoose}
          value={choice.value}
        />
      ))}
    </div>
  );
}
