import { Content } from "@radix-ui/react-popover";
import type { ReactNode } from "react";

const GAP = 6;
const EDGE = 12;

interface FootPopoverContentParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function FootPopoverContent(parts: FootPopoverContentParts): ReactNode {
  return (
    <Content align="start" asChild collisionPadding={EDGE} side="top" sideOffset={GAP}>
      <div
        aria-label={parts.label}
        className="z-50 flex max-h-[min(28rem,calc(100dvh-8rem))] w-[min(20rem,calc(100vw-1.5rem))] flex-col gap-[2px] overflow-y-auto overscroll-contain rounded-[12px] border bg-background p-[6px] text-[13px] shadow-lg"
      >
        {parts.children}
      </div>
    </Content>
  );
}
