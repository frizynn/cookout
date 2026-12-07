import { Alert } from "../../design-system/content.tsx";
import type { HostedRoute } from "../../paths/index.ts";
import { PlainComposer } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { SessionChat } from "./session-chat.tsx";
import { useCallback } from "react";
import { useHostSession } from "./use-host-session.ts";

const TEXT = {
  hint: "Enter sends · it answers here, in your own conversation with it",
  label: (name: string) => `Write to ${name}`,
  send: "Send",
  thinking: (name: string) => `${name} is answering…`,
} as const;

interface HostedChatProps {
  readonly route: HostedRoute;
}

export function HostedChat(props: HostedChatProps): ReactNode {
  const { route } = props;
  const view = useHostSession({ host: route.host, name: "session", session: route.agent, tab: "chat" });
  const { chat, store } = view;
  const handleSend = useCallback(
    (text: string) => {
      store.send(text, false);
    },
    [store],
  );
  return (
    <>
      <SessionChat view={view} />
      {view.working && (
        <p className="mx-auto w-full max-w-[824px] px-[14px] text-[12.5px] text-faint">{TEXT.thinking(view.title)}</p>
      )}
      {chat.sendRefusal !== null && <Alert>{chat.sendRefusal.message}</Alert>}
      {chat.refusal === null && (
        <PlainComposer
          busy={chat.sending}
          hint={TEXT.hint}
          label={TEXT.label(view.title)}
          onSend={handleSend}
          placeholder={TEXT.label(view.title)}
          send={TEXT.send}
        />
      )}
    </>
  );
}
