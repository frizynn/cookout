import type { AgentIconName, AgentTimelineTone } from "../../design-system/agent-page.tsx";
import type { HostedActivityKind } from "../../agent-sessions/hosted-agents.ts";

interface ActivityKindShown {
  readonly icon: AgentIconName;
  readonly tone: AgentTimelineTone;
  readonly tag: string;
}

const ACTIVITY_KINDS: Readonly<Record<HostedActivityKind, ActivityKindShown>> = {
  auto: { icon: "server", tag: "Automatic", tone: "auto" },
  change: { icon: "pencil", tag: "Change", tone: "change" },
  chat: { icon: "chat", tag: "Chat", tone: "chat" },
  refused: { icon: "slash", tag: "Refused", tone: "alert" },
  run: { icon: "clock", tag: "Scheduled", tone: "plain" },
  sent: { icon: "send", tag: "Sent", tone: "sent" },
};

export { ACTIVITY_KINDS };
