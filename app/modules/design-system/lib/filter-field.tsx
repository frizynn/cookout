import { useCallback, useRef } from "react";
import { FIELD } from "./field-look.ts";
import type { FilterFieldParts } from "./parts.ts";
import type { ReactNode } from "react";

export function FilterField(parts: FilterFieldParts): ReactNode {
  const { onEdit } = parts;
  const box = useRef<HTMLInputElement>(null);
  const handleChange = useCallback(() => {
    if (box.current !== null) {
      onEdit(box.current.value);
    }
  }, [onEdit]);
  return (
    <input
      aria-label={parts.label}
      autoComplete="off"
      className={`w-64 max-w-full max-md:w-full max-md:basis-full ${FIELD}`}
      onChange={handleChange}
      placeholder={`${parts.label}…`}
      ref={box}
      spellCheck={false}
      type="text"
      value={parts.value}
    />
  );
}
