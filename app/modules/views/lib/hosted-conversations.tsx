import { ConversationPicker } from "../../design-system/agent-page.tsx";
import type { HostedConversation } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { PickedConversation } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { agoIn } from "../../format/index.ts";
import { useMemo } from "react";

const TEXT = {
  label: "Conversación",
  many: "mensajes",
  mine: (name: string) => `Vos y ${name}`,
  note: "Cada conversación es privada de su persona: de las otras ves cuándo y cuántos mensajes, nunca qué dicen. Nadie más lee la tuya, tampoco el dueño ni un admin.",
  one: "1 mensaje",
  theirs: (person: string, name: string) => `${person} y ${name}`,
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
