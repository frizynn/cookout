import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";
import type { Shortcut } from "./shortcut.ts";
import { Tooltip } from "./tooltip.tsx";
import { useMemo } from "react";

interface PanelAction {
  readonly label: string;
  readonly name?: string;
  readonly shortcut: Shortcut;
  readonly onAction: () => void;
}

interface PanelActionButtonParts {
  readonly action: PanelAction;
}

export function PanelActionButton(parts: PanelActionButtonParts): ReactNode {
  const { label, onAction: handleClick, shortcut } = parts.action;
  const lines = useMemo(() => [`${label} (${shortcut.label})`], [label, shortcut]);
  return (
    <Tooltip lines={lines}>
      <button
        aria-keyshortcuts={shortcut.keys}
        aria-label={parts.action.name}
        className={`shrink-0 ${SECONDARY_BUTTON}`}
        onClick={handleClick}
        type="button"
      >
        {label}
      </button>
    </Tooltip>
  );
}

export type { PanelAction };
