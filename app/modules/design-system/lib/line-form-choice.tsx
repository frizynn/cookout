import type { ReactNode } from "react";
import { RowSelect } from "./row-select.tsx";
import type { RowSelectParts } from "./row-select.tsx";

interface LineFormChoiceParts {
  readonly choice?: RowSelectParts | null | undefined;
}

export function LineFormChoice(parts: LineFormChoiceParts): ReactNode {
  if (typeof parts.choice !== "object" || parts.choice === null) {
    return null;
  }
  const handleEdit = parts.choice.onEdit;
  return (
    <RowSelect
      label={parts.choice.label}
      onEdit={handleEdit}
      options={parts.choice.options}
      value={parts.choice.value}
    />
  );
}
