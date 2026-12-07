import { InlineEditActions } from "./inline-edit-actions.tsx";
import { InlineEditBox } from "./inline-edit-box.tsx";
import type { InlineEditParts } from "./inline-edit-parts.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  hint: "Enter saves · Esc cancels",
  lines: "Enter saves · Shift+Enter adds a line · Esc cancels",
} as const;

function hintOf(multiline: boolean): string {
  if (multiline) {
    return TEXT.lines;
  }
  return TEXT.hint;
}

export function InlineEdit(parts: InlineEditParts): ReactNode {
  const { onSubmit } = parts;
  const handleCancel = parts.onCancel;
  const handleEdit = parts.onEdit;
  const submitted = useCallback(() => {
    onSubmit();
  }, [onSubmit]);
  return (
    <form action={submitted} aria-label={parts.label} className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex min-w-0 items-start gap-[2px]">
        <InlineEditBox
          error={parts.error}
          label={parts.label}
          limit={parts.limit}
          look={parts.look}
          multiline={parts.multiline}
          onCancel={handleCancel}
          onEdit={handleEdit}
          onSubmit={submitted}
          saving={parts.saving}
          value={parts.value}
        />
        <InlineEditActions onCancel={handleCancel} saving={parts.saving} />
      </span>
      {parts.error !== null && (
        <span className="text-[12px] leading-[1.4] text-destructive" role="alert">
          {parts.error}
        </span>
      )}
      <span className="text-[11px] leading-[1.4] text-faint max-md:hidden">{hintOf(parts.multiline)}</span>
    </form>
  );
}
