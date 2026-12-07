import { ConversationPickerRow } from "./conversation-picker-row.tsx";
import type { ReactNode } from "react";

interface ConversationPickerRowsParts {
  readonly current: string;
  readonly note: string;
  readonly others: readonly { readonly title: string; readonly detail: string }[];
}

export function ConversationPickerRows(parts: ConversationPickerRowsParts): ReactNode {
  return (
    <>
      <ConversationPickerRow current detail="" title={parts.current} />
      {parts.others.map((other) => (
        <ConversationPickerRow current={false} detail={other.detail} key={other.title} title={other.title} />
      ))}
      <p className="px-[8px] pt-[6px] pb-[4px] text-[12px] leading-[1.45] text-muted-foreground">{parts.note}</p>
    </>
  );
}
