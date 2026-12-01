import type { ButtonParts } from "./parts.ts";
import { PRIMARY_BUTTON } from "./button-look.ts";
import type { ReactNode } from "react";
import { useKeptFocus } from "./use-kept-focus.ts";

export function SubmitButton(parts: Omit<ButtonParts, "onClick">): ReactNode {
  useKeptFocus(parts.disabled === true);
  return (
    <button className={`self-start max-md:self-stretch ${PRIMARY_BUTTON}`} disabled={parts.disabled} type="submit">
      {parts.children}
    </button>
  );
}
