import type { ChangeEvent, ReactNode } from "react";
import { FIELD } from "./field-look.ts";
import { useCallback } from "react";

interface PickFormOption {
  readonly value: string;
  readonly label: string;
}

interface PickFormSelectParts {
  readonly control: string;
  readonly none: string;
  readonly placeholder: string;
  readonly value: string;
  readonly options: readonly PickFormOption[];
  readonly onEdit: (value: string) => void;
}

export function PickFormSelect(parts: PickFormSelectParts): ReactNode {
  const { onEdit } = parts;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onEdit(event.currentTarget.value);
    },
    [onEdit],
  );
  return (
    <select className={`min-w-0 flex-1 ${FIELD}`} id={parts.control} onChange={handleChange} value={parts.value}>
      <option value={parts.none}>{parts.placeholder}</option>
      {parts.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export type { PickFormOption };
