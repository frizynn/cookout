import { HOVER_FILL, PRESS } from "./hover-look.ts";
import { PencilIcon } from "./pencil-icon.tsx";
import type { ReactNode } from "react";

interface EditPencilParts {
  readonly label: string;
  readonly onEdit: () => void;
  readonly over?: boolean;
  readonly picker?: boolean;
}

function markerOf(picker: boolean): string | null {
  if (picker) {
    return "";
  }
  return null;
}

const SHOWN = `${PRESS} inline-flex shrink-0 items-center justify-center rounded-[7px] text-muted-foreground hover:text-foreground focus-visible:opacity-100 md:opacity-0 md:group-hover/edit:opacity-100 md:group-focus-within/edit:opacity-100 [&>svg]:h-3.5 [&>svg]:w-3.5`;

function placeOf(over: boolean): string {
  if (over) {
    return `${SHOWN} absolute -right-1.5 -bottom-1.5 size-6 border bg-raised shadow-sm`;
  }
  return `${SHOWN} size-6 ${HOVER_FILL} max-md:size-8`;
}

export function EditPencil(parts: EditPencilParts): ReactNode {
  const handleClick = parts.onEdit;
  return (
    <button
      aria-label={parts.label}
      className={placeOf(parts.over === true)}
      data-avatar-picker={markerOf(parts.picker === true)}
      onClick={handleClick}
      title={parts.label}
      type="button"
    >
      <PencilIcon />
    </button>
  );
}
