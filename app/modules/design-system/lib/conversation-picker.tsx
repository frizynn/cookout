import { Portal, Root } from "@radix-ui/react-popover";
import { ConversationPickerList } from "./conversation-picker-list.tsx";
import { ConversationPickerTrigger } from "./conversation-picker-trigger.tsx";
import type { ReactNode } from "react";

interface PickedConversation {
  readonly title: string;
  readonly detail: string;
}

interface ConversationPickerParts {
  readonly label: string;
  readonly current: string;
  readonly others: readonly PickedConversation[];
  readonly note: string;
}

export function ConversationPicker(parts: ConversationPickerParts): ReactNode {
  return (
    <Root>
      <ConversationPickerTrigger current={parts.current} label={parts.label} />
      <Portal>
        <ConversationPickerList current={parts.current} note={parts.note} others={parts.others} />
      </Portal>
    </Root>
  );
}

export type { PickedConversation };
