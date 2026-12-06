import { Portal, Root } from "@radix-ui/react-dropdown-menu";
import type { MenuChoice } from "./menu-parts.ts";
import { MoreActionsContent } from "./more-actions-content.tsx";
import { PanelMoreButton } from "./panel-more-button.tsx";
import type { ReactNode } from "react";
import { useBelowHeader } from "./use-below-header.ts";
import { useCallback } from "react";
import { useFocusReturn } from "./use-focus-return.ts";

interface PanelMoreActionsParts {
  readonly choices: readonly MenuChoice[];
  readonly label: string;
}

export function PanelMoreActions(parts: PanelMoreActionsParts): ReactNode {
  const menu = useFocusReturn();
  const below = useBelowHeader();
  const handleMeasure = below.measure;
  const handleOpenChange = menu.onOpenChange;
  const handleReturned = menu.onReturned;
  const { open } = menu;
  const handleTap = useCallback(() => {
    handleOpenChange(!open);
  }, [handleOpenChange, open]);
  return (
    <Root onOpenChange={handleOpenChange} open={open}>
      <PanelMoreButton label={parts.label} onMeasure={handleMeasure} onTap={handleTap} />
      <Portal>
        <MoreActionsContent choices={parts.choices} onReturned={handleReturned} sideOffset={below.offset} />
      </Portal>
    </Root>
  );
}
