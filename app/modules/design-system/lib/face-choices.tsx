import { FaceChoice } from "./face-choice.tsx";
import type { ReactNode } from "react";

interface FaceChoicesParts {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly faces: readonly string[];
}

export function FaceChoices(parts: FaceChoicesParts): ReactNode {
  return (
    <fieldset className="flex flex-wrap gap-[6px]">
      <legend className="mb-[6px] text-[12.5px] text-muted-foreground">{parts.label}</legend>
      {parts.faces.map((face) => (
        <FaceChoice checked={face === parts.value} face={face} key={face} name={parts.name} />
      ))}
    </fieldset>
  );
}
