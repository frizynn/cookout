import type { ChangeEvent, ReactNode } from "react";
import { FIELD } from "./field-look.ts";
import { useCallback } from "react";

interface RowSelectOption {
  readonly value: string;
  readonly label: string;
}

interface RowSelectParts {
  readonly label: string;
  readonly value: string;
  readonly options: readonly RowSelectOption[];
  readonly onEdit: (value: string) => void;
}

export type { RowSelectParts };

export function RowSelect(parts: RowSelectParts): ReactNode {
  const { onEdit } = parts;
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onEdit(event.currentTarget.value);
    },
    [onEdit],
  );
  return (
    <select aria-label={parts.label} className={`w-auto ${FIELD}`} onChange={handleChange} value={parts.value}>
      {parts.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
