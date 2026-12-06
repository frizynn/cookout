import { EditPencil } from "./edit-pencil.tsx";
import type { ReactNode } from "react";

interface EditableNoteParts {
  readonly text: string | null;
  readonly empty: string;
  readonly label: string;
  readonly onEdit: (() => void) | null;
}

function lookOf(text: string | null): string {
  if (text === null) {
    return "min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground/70 italic";
  }
  return "min-w-0 flex-1 text-[13px] leading-relaxed whitespace-pre-line text-muted-foreground";
}

export function EditableNote(parts: EditableNoteParts): ReactNode {
  const { onEdit } = parts;
  if (onEdit === null && parts.text === null) {
    return null;
  }
  return (
    <div className="group/edit flex items-start gap-[8px] px-[8px] py-[7px]" data-look="row">
      <p className={lookOf(parts.text)}>{parts.text ?? parts.empty}</p>
      {onEdit !== null && <EditPencil label={parts.label} onEdit={onEdit} />}
    </div>
  );
}
