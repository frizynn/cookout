import type { ChangeEvent, KeyboardEvent, ReactNode } from "react";
import type { InlineEditParts } from "./inline-edit-parts.ts";
import { inlineLookOf } from "./inline-edit-look.ts";
import { onInlineKey } from "./inline-edit-keys.ts";
import { useCallback } from "react";
import { useFocusOnOpen } from "./focus-on-open.ts";

export function InlineEditArea(parts: InlineEditParts): ReactNode {
  const { onCancel, onEdit } = parts;
  const area = useFocusOnOpen<HTMLTextAreaElement>(true);
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onEdit(event.currentTarget.value);
    },
    [onEdit],
  );
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      onInlineKey({ event, onCancel });
    },
    [onCancel],
  );
  return (
    <textarea
      aria-label={parts.label}
      className={inlineLookOf(parts)}
      maxLength={parts.limit}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      readOnly={parts.saving}
      ref={area}
      rows={2}
      value={parts.value}
    />
  );
}
