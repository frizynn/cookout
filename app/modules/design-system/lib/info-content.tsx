import { Content, Portal } from "@radix-ui/react-popover";
import type { ReactNode } from "react";

const GAP = 6;
const EDGE = 16;

interface InfoContentParts {
  readonly text: string;
}

export function InfoContent(parts: InfoContentParts): ReactNode {
  return (
    <Portal>
      <Content align="start" asChild collisionPadding={EDGE} sideOffset={GAP}>
        <div className="z-50 max-w-[min(18rem,calc(100vw-2rem))] rounded-[10px] border bg-background px-3 py-2 text-[13px] leading-relaxed text-foreground shadow-lg outline-none">
          {parts.text}
        </div>
      </Content>
    </Portal>
  );
}
