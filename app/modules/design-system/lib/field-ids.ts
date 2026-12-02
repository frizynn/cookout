import type { FieldIds, PromptFieldParts } from "./prompt-parts.ts";
import { FIELD } from "./field-look.ts";
import { useId } from "react";

const CONTROL = `${FIELD} aria-invalid:border-destructive`;

function useFieldIds(parts: PromptFieldParts): FieldIds {
  const control = useId();
  const help = `${control}-help`;
  const error = `${control}-error`;
  const described: string[] = [];
  if (parts.error !== null) {
    described.push(error);
  }
  if (parts.help !== null) {
    described.push(help);
  }
  return { control, describedBy: described.join(" "), error, help };
}

export { CONTROL, useFieldIds };
