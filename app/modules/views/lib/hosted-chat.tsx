import { AgentChatColumn } from "../../design-system/agent-page.tsx";
import { Alert } from "../../design-system/content.tsx";
import { HostedChatActions } from "./hosted-chat-actions.tsx";
import { HostedHeader } from "./hosted-header.tsx";
import type { HostedPanelShown } from "./use-hosted-panel.ts";
import { HostedTranscript } from "./hosted-transcript.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useHostSession } from "./use-host-session.ts";
import { useRunRefresh } from "./use-run-refresh.ts";

const TEXT = { notices: "This bot only posts notices: it doesn't chat." } as const;

interface HostedChatProps {
  readonly view: HostedView;
  readonly panel: HostedPanelShown;
}

function isNotices(view: HostedView): boolean {
  return view.page !== null && typeof view.page.notices === "string";
}

export function HostedChat(props: HostedChatProps): ReactNode {
  const { view } = props;
  const { route } = view;
  const chat = useHostSession({ host: route.host, name: "session", session: route.agent, tab: "chat" });
  useRunRefresh({ refresh: view.store.refresh, working: chat.working });
  return (
    <AgentChatColumn>
      <HostedHeader panel={props.panel} view={view} />
      <HostedTranscript chat={chat} view={view} />
      {chat.chat.refusal !== null && <Alert>{chat.chat.refusal.message}</Alert>}
      {isNotices(view) && (
        <p className="mx-auto w-full max-w-[860px] px-[18px] pb-[16px] text-[13px] text-muted-foreground">
          {TEXT.notices}
        </p>
      )}
      {!isNotices(view) && chat.chat.refusal === null && <HostedChatActions chat={chat} view={view} />}
    </AgentChatColumn>
  );
}
