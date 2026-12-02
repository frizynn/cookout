import type { PanelTitleEdit } from "./panel-titling-parts.ts";
import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";
import { useFocusOnOpen } from "./focus-on-open.ts";

interface PanelTitleEditButtonParts {
  readonly edit: PanelTitleEdit;
}

export function PanelTitleEditButton(parts: PanelTitleEditButtonParts): ReactNode {
  const { focused, label, onEdit: handleClick } = parts.edit;
  const button = useFocusOnOpen<HTMLButtonElement>(focused);
  return (
    <button className={`shrink-0 ${SECONDARY_BUTTON}`} onClick={handleClick} ref={button} type="button">
      {label}
    </button>
  );
}
