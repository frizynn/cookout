import type { ChannelName, TopLevelMessage } from "../../sdk/index.ts";
import { PanelGroup, PanelLinkRow, PanelRow } from "../../design-system/layout.tsx";
import type { ChannelMessagesState } from "../../board/index.ts";
import type { ReactNode } from "react";
import { hrefOf } from "../../paths/index.ts";
import { useChannelPage } from "./use-board.ts";

const TEXT = { label: "Open threads", none: "No open threads in the loaded messages" } as const;

const NONE = 0;
const SHOWN = 8;
const NO_THREADS: readonly TopLevelMessage[] = [];

interface PanelOpenThreadsProps {
  readonly channel: ChannelName;
}

function isOpenThread(message: TopLevelMessage): boolean {
  return message.replyCount > NONE && typeof message.closedAt !== "string";
}

function openThreadsOf(page: ChannelMessagesState): readonly TopLevelMessage[] {
  if (page.status !== "loaded") {
    return NO_THREADS;
  }
  return page.messages
    .filter((message) => isOpenThread(message))
    .toReversed()
    .slice(NONE, SHOWN);
}

function titleOf(message: TopLevelMessage): string {
  return message.title ?? message.text;
}

function repliesOf(message: TopLevelMessage): string {
  return `${String(message.replyCount)} replies · @${message.author.name}`;
}

export function PanelOpenThreads(props: PanelOpenThreadsProps): ReactNode {
  const { channel } = props;
  const threads = openThreadsOf(useChannelPage(channel));
  return (
    <PanelGroup label={TEXT.label}>
      {threads.map((message) => (
        <PanelLinkRow
          detail={repliesOf(message)}
          href={hrefOf({ channel, name: "thread", thread: message.id })}
          key={message.id}
          title={titleOf(message)}
        />
      ))}
      {threads.length === NONE && <PanelRow detail={null} title={TEXT.none} />}
    </PanelGroup>
  );
}
