import { DetailsIcon } from "./details-icon.tsx";
import { ICON_BUTTON } from "./icon-button-style.ts";
import { PanelIcon } from "./panel-icon.tsx";
import type { ReactNode } from "react";

interface PanelToggleParts {
  readonly label: string;
  readonly pressed: boolean;
  readonly onClick: () => void;
  readonly details?: boolean;
}

export function PanelToggle(parts: PanelToggleParts): ReactNode {
  const { onClick } = parts;
  return (
    <button
      aria-label={parts.label}
      aria-pressed={parts.pressed}
      className={`${ICON_BUTTON} aria-pressed:bg-accent aria-pressed:text-foreground`}
      onClick={onClick}
      title={parts.label}
      type="button"
    >
      {parts.details !== true && <PanelIcon />}
      {parts.details === true && <DetailsIcon />}
    </button>
  );
}
