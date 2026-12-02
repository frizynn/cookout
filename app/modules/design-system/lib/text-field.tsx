import { FIELD } from "./field-look.ts";
import type { ReactNode } from "react";
import type { TextFieldParts } from "./parts.ts";
import { useFocusOnOpen } from "./focus-on-open.ts";

const TYPES = { secret: "password", text: "text" } as const;

export function TextField(parts: TextFieldParts): ReactNode {
  const box = useFocusOnOpen<HTMLInputElement>(parts.focused === true);
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground max-md:text-[13px]">
      {parts.label}
      <input
        autoComplete="off"
        className={`font-normal ${FIELD}`}
        name={parts.name}
        ref={box}
        required
        spellCheck={false}
        type={TYPES[parts.kind ?? "secret"]}
      />
    </label>
  );
}
