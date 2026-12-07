import { Close } from "@radix-ui/react-popover";
import type { ReactNode } from "react";

interface PopoverPickParts {
  readonly children: ReactNode;
}

export function PopoverPick(parts: PopoverPickParts): ReactNode {
  return <Close asChild>{parts.children}</Close>;
}
