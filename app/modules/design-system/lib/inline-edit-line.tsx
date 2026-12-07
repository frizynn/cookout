import type { ChangeEvent, KeyboardEvent, ReactNode } from "react";
import type { InlineEditParts } from "./inline-edit-parts.ts";
import { inlineLookOf } from "./inline-edit-look.ts";
import { onInlineKey } from "./inline-edit-keys.ts";
import { useCallback } from "react";
import { useFocusOnOpen } from "./focus-on-open.ts";

export function InlineEditLine(parts: InlineEditParts): ReactNode {
  const { onCancel, onEdit } = parts;
  const line = useFocusOnOpen<HTMLInputElement>(true);
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onEdit(event.currentTarget.value);
    },
    [onEdit],
  );
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      onInlineKey({ event, onCancel });
    },
    [onCancel],
  );
  return (
    <input
      aria-label={parts.label}
      autoComplete="off"
      className={inlineLookOf(parts)}
      maxLength={parts.limit}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      readOnly={parts.saving}
      ref={line}
      spellCheck={false}
      type="text"
      value={parts.value}
    />
  );
}
