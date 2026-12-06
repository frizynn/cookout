import { EditPencil } from "./edit-pencil.tsx";
import type { ReactNode } from "react";

interface NameEditing {
  readonly label: string;
  readonly onEdit: () => void;
}

interface WhoCardNameEditParts {
  readonly edit: NameEditing | null;
}

export function WhoCardNameEdit(parts: WhoCardNameEditParts): ReactNode {
  const { edit } = parts;
  if (edit === null) {
    return null;
  }
  const handleEdit = edit.onEdit;
  return <EditPencil label={edit.label} onEdit={handleEdit} />;
}

export type { NameEditing };
