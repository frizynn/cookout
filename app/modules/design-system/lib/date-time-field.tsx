import { DateField } from "./date-field.tsx";
import type { InputFieldParts } from "./prompt-parts.ts";
import type { ReactNode } from "react";
import { TimeField } from "./time-field.tsx";

interface DateTimeFieldParts extends InputFieldParts {
  readonly kind: "date" | "time";
}

export function DateTimeField(parts: DateTimeFieldParts): ReactNode {
  const { error, help, label, onEdit, required, value } = parts;
  if (parts.kind === "date") {
    return (
      <DateField
        error={error}
        help={help}
        kind="date"
        label={label}
        onEdit={onEdit}
        required={required}
        value={value}
      />
    );
  }
  return (
    <TimeField error={error} help={help} kind="time" label={label} onEdit={onEdit} required={required} value={value} />
  );
}
