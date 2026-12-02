import { FIELD } from "./field-look.ts";
import type { ReactNode } from "react";
import { optionIdOf } from "./option-id.ts";

interface ComboboxFieldParts {
  readonly label: string;
  readonly placeholder: string;
  readonly keys: string;
  readonly list: string;
  readonly box: string;
  readonly expanded: boolean;
  readonly active: number | null;
  readonly defaultValue: string;
}

interface Active {
  readonly option?: string;
}

function activeOf({ active, expanded, list }: ComboboxFieldParts): Active {
  if (!expanded || active === null) {
    return {};
  }
  return { option: optionIdOf({ index: active, list }) };
}

export function ComboboxField(parts: ComboboxFieldParts): ReactNode {
  const active = activeOf(parts);
  return (
    <input
      aria-activedescendant={active.option}
      aria-autocomplete="list"
      aria-controls={parts.list}
      aria-expanded={parts.expanded}
      aria-keyshortcuts={parts.keys}
      aria-label={parts.label}
      autoComplete="off"
      className={`w-full ${FIELD}`}
      defaultValue={parts.defaultValue}
      id={parts.box}
      placeholder={parts.placeholder}
      role="combobox"
      spellCheck={false}
      type="search"
    />
  );
}
