import type { AgentIconName } from "./agent-icon.tsx";
import { HeaderPopoverContent } from "./header-popover-content.tsx";
import { HeaderPopoverTrigger } from "./header-popover-trigger.tsx";
import type { ReactNode } from "react";
import { Root } from "@radix-ui/react-popover";

interface HeaderPopoverParts {
  readonly label: string;
  readonly icon?: AgentIconName;
  readonly children: ReactNode;
}

export function HeaderPopover(parts: HeaderPopoverParts): ReactNode {
  return (
    <Root>
      <HeaderPopoverTrigger icon={parts.icon ?? null} label={parts.label} />
      <HeaderPopoverContent label={parts.label}>{parts.children}</HeaderPopoverContent>
    </Root>
  );
}
