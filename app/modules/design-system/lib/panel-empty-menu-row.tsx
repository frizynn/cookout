import type { AgentIconName } from "./agent-icon.tsx";
import { HeaderPopoverContent } from "./header-popover-content.tsx";
import { PanelEmptyMenuTrigger } from "./panel-empty-menu-trigger.tsx";
import type { ReactNode } from "react";
import { Root } from "@radix-ui/react-popover";

interface PanelEmptyMenuRowParts {
  readonly icon: AgentIconName;
  readonly label: string;
  readonly children: ReactNode;
}

export function PanelEmptyMenuRow(parts: PanelEmptyMenuRowParts): ReactNode {
  return (
    <li className="max-md:hidden">
      <Root>
        <PanelEmptyMenuTrigger icon={parts.icon} label={parts.label} />
        <HeaderPopoverContent label={parts.label}>{parts.children}</HeaderPopoverContent>
      </Root>
    </li>
  );
}
