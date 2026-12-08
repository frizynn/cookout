import { ConversationPicker } from "../../design-system/agent-page.tsx";
import type { HostedConversation } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { PickedConversation } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { agoIn } from "../../format/index.ts";
import { useMemo } from "react";

const TEXT = {
  label: "Conversation",
  many: "messages",
  mine: (name: string) => `You and ${name}`,
  note: "Each conversation is private to its person: of the others you see when and how many messages, never what they say. No one else reads yours, not the owner and not an admin.",
  one: "1 message",
  theirs: (person: string, name: string) => `${person} and ${name}`,
} as const;

const SEPARATOR = " · ";
const ONE = 1;

function messagesOf(count: number): string {
  if (count === ONE) {
    return TEXT.one;
  }
  return `${String(count)} ${TEXT.many}`;
}

function detailOf(conversation: HostedConversation, zone: string): string {
  const parts = [messagesOf(conversation.messages)];
  if (typeof conversation.last === "string") {
    parts.push(agoIn({ iso: conversation.last, timeZone: zone }));
  }
  return parts.join(SEPARATOR);
}

interface HostedConversationsProps {
  readonly view: HostedView;
}

export function HostedConversations(props: HostedConversationsProps): ReactNode {
  const { view } = props;
  const { conversations, title, zone } = view;
  const others = useMemo<readonly PickedConversation[]>(
    () =>
      conversations.map((conversation) => ({
        detail: detailOf(conversation, zone),
        title: TEXT.theirs(conversation.with, title),
      })),
    [conversations, title, zone],
  );
  if (view.page !== null && typeof view.page.notices === "string") {
    return null;
  }
  return <ConversationPicker current={TEXT.mine(title)} label={TEXT.label} note={TEXT.note} others={others} />;
}
