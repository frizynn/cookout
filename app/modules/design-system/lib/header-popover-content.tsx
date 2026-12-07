import { Content, Portal } from "@radix-ui/react-popover";
import type { ReactNode } from "react";

const GAP = 6;
const EDGE = 12;

interface HeaderPopoverContentParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function HeaderPopoverContent(parts: HeaderPopoverContentParts): ReactNode {
  return (
    <Portal>
      <Content align="end" asChild collisionPadding={EDGE} sideOffset={GAP}>
        <div
          aria-label={parts.label}
          className="z-50 flex max-h-[min(32rem,calc(100dvh-6rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col gap-[6px] overflow-y-auto overscroll-contain rounded-[12px] border bg-background p-[8px] shadow-lg [&_details]:mb-0 [&_details]:max-w-none"
        >
          {parts.children}
        </div>
      </Content>
    </Portal>
  );
}
