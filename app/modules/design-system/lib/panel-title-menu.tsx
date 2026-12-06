import { ActionContextMenu } from "./action-context-menu.tsx";
import type { MenuChoice } from "./menu-parts.ts";
import type { ReactNode } from "react";

interface PanelTitleMenuParts {
  readonly choices: readonly MenuChoice[];
  readonly label: string;
  readonly children: ReactNode;
}

export function PanelTitleMenu(parts: PanelTitleMenuParts): ReactNode {
  return (
    <ActionContextMenu choices={parts.choices} label={parts.label}>
      <div className="flex min-w-0 flex-1">{parts.children}</div>
    </ActionContextMenu>
  );
}
