import { useCallback, useRef } from "react";
import type { DataAreaParts } from "./parts.ts";
import { FIELD } from "./field-look.ts";
import type { ReactNode } from "react";

export function SecretField(parts: DataAreaParts): ReactNode {
  const { onEdit } = parts;
  const box = useRef<HTMLInputElement>(null);
  const handleEdit = useCallback(() => {
    if (box.current !== null) {
      onEdit(box.current.value);
    }
  }, [onEdit]);
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground max-md:text-[13px]">
      {parts.label}
      <input
        autoComplete="off"
        className={`font-normal ${FIELD}`}
        name={parts.name}
        onChange={handleEdit}
        ref={box}
        spellCheck={false}
        type="password"
        value={parts.value}
      />
    </label>
  );
}
