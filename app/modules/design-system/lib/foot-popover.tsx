import { Portal, Root } from "@radix-ui/react-popover";
import { FootPopoverContent } from "./foot-popover-content.tsx";
import { FootPopoverTrigger } from "./foot-popover-trigger.tsx";
import type { ReactNode } from "react";

interface FootPopoverParts {
  readonly label: string;
  readonly trigger: ReactNode;
  readonly children: ReactNode;
}

export function FootPopover(parts: FootPopoverParts): ReactNode {
  return (
    <Root>
      <FootPopoverTrigger label={parts.label}>{parts.trigger}</FootPopoverTrigger>
      <Portal>
        <FootPopoverContent label={parts.label}>{parts.children}</FootPopoverContent>
      </Portal>
    </Root>
  );
}
