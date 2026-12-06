import { PANEL_ICON } from "./panel-icon-look.ts";
import type { PanelTitleEdit } from "./panel-titling-parts.ts";
import { PencilIcon } from "./pencil-icon.tsx";
import type { ReactNode } from "react";
import { useFocusOnOpen } from "./focus-on-open.ts";

interface PanelTitleEditButtonParts {
  readonly edit: PanelTitleEdit;
}

export function PanelTitleEditButton(parts: PanelTitleEditButtonParts): ReactNode {
  const { focused, label, onEdit: handleClick } = parts.edit;
  const button = useFocusOnOpen<HTMLButtonElement>(focused);
  return (
    <button
      aria-label={label}
      className={`${PANEL_ICON} md:opacity-0 md:group-hover/header:opacity-100 md:focus-visible:opacity-100`}
      onClick={handleClick}
      ref={button}
      title={label}
      type="button"
    >
      <PencilIcon />
    </button>
  );
}
