import { EditPencil } from "./edit-pencil.tsx";
import type { ReactNode } from "react";

interface AvatarEditParts {
  readonly label: string;
  readonly onEdit: () => void;
  readonly children: ReactNode;
}

export function AvatarEdit(parts: AvatarEditParts): ReactNode {
  const handleEdit = parts.onEdit;
  return (
    <span className="group/edit relative flex shrink-0">
      {parts.children}
      <EditPencil label={parts.label} onEdit={handleEdit} over picker />
    </span>
  );
}
