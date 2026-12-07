import { AgentChatColumn } from "../../design-system/agent-page.tsx";
import { Alert } from "../../design-system/content.tsx";
import { HostedChatActions } from "./hosted-chat-actions.tsx";
import { HostedTranscript } from "./hosted-transcript.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useHostSession } from "./use-host-session.ts";

const TEXT = { notices: "Este bot sólo publica avisos: no conversa." } as const;

interface HostedChatProps {
  readonly view: HostedView;
}

function isNotices(view: HostedView): boolean {
  return view.page !== null && typeof view.page.notices === "string";
}

export function HostedChat(props: HostedChatProps): ReactNode {
  const { view } = props;
  const { route } = view;
  const chat = useHostSession({ host: route.host, name: "session", session: route.agent, tab: "chat" });
  return (
    <AgentChatColumn>
      <HostedTranscript chat={chat} view={view} />
      {chat.chat.refusal !== null && <Alert>{chat.chat.refusal.message}</Alert>}
      {isNotices(view) && <Alert>{TEXT.notices}</Alert>}
      {!isNotices(view) && chat.chat.refusal === null && <HostedChatActions chat={chat} view={view} />}
    </AgentChatColumn>
  );
}
