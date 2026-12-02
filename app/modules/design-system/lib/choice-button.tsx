import type { ReactNode } from "react";
import { segmentLook } from "./segment-look.ts";
import { useCallback } from "react";

interface ChoiceButtonParts {
  readonly label: string;
  readonly name: string;
  readonly value: string;
  readonly chosen: boolean;
  readonly onChoose: (value: string) => void;
}

export function ChoiceButton(parts: ChoiceButtonParts): ReactNode {
  const { onChoose, value } = parts;
  const handleChange = useCallback(() => {
    onChoose(value);
  }, [onChoose, value]);
  return (
    <label className={`cursor-pointer has-focus-visible:ring-1 ${segmentLook(parts.chosen)}`}>
      <input
        checked={parts.chosen}
        className="sr-only"
        name={parts.name}
        onChange={handleChange}
        type="radio"
        value={value}
      />
      {parts.label}
    </label>
  );
}
