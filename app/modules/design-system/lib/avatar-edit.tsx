import type { ChangeEvent, ReactNode } from "react";
import { useCallback, useRef } from "react";
import { EditPencil } from "./edit-pencil.tsx";

interface AvatarEditParts {
  readonly label: string;
  readonly accept: readonly string[];
  readonly onFile: (file: File) => void;
  readonly children: ReactNode;
}

export function AvatarEdit(parts: AvatarEditParts): ReactNode {
  const { onFile } = parts;
  const picker = useRef<HTMLInputElement>(null);
  const handleEdit = useCallback(() => {
    if (picker.current !== null) {
      picker.current.click();
    }
  }, []);
  const handlePicked = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      for (const file of input.files ?? []) {
        onFile(file);
      }
      input.value = "";
    },
    [onFile],
  );
  return (
    <span className="group/edit relative flex shrink-0">
      {parts.children}
      <EditPencil label={parts.label} onEdit={handleEdit} over picker />
      <input
        accept={parts.accept.join(",")}
        aria-hidden="true"
        className="hidden"
        onChange={handlePicked}
        ref={picker}
        tabIndex={-1}
        type="file"
      />
    </span>
  );
}
