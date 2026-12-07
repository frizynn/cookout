import { Content } from "@radix-ui/react-popover";
import { ConversationPickerRows } from "./conversation-picker-rows.tsx";
import type { ReactNode } from "react";

interface ConversationPickerListParts {
  readonly current: string;
  readonly others: readonly { readonly title: string; readonly detail: string }[];
  readonly note: string;
}

const GAP = 6;
const EDGE = 16;

export function ConversationPickerList(parts: ConversationPickerListParts): ReactNode {
  return (
    <Content align="start" asChild collisionPadding={EDGE} sideOffset={GAP}>
      <div className="z-50 flex w-[min(20rem,calc(100vw-2rem))] origin-(--radix-popover-content-transform-origin) flex-col gap-[2px] rounded-[10px] border bg-background p-[6px] text-[13px] shadow-lg outline-none motion-safe:animate-pop-in">
        <ConversationPickerRows current={parts.current} note={parts.note} others={parts.others} />
      </div>
    </Content>
  );
}
