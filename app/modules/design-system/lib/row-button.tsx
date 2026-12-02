import type { ButtonParts } from "./parts.ts";
import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";

export function RowButton(parts: ButtonParts): ReactNode {
  const { onClick } = parts;
  return (
    <span className="relative z-10 flex">
      <button className={SECONDARY_BUTTON} disabled={parts.disabled} onClick={onClick} type="button">
        {parts.children}
      </button>
    </span>
  );
}
