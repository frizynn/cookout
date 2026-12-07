import type { AgentIconName, AgentTimelineTone } from "../../design-system/agent-page.tsx";
import type { HostedActivityKind } from "../../agent-sessions/hosted-agents.ts";

interface ActivityKindShown {
  readonly icon: AgentIconName;
  readonly tone: AgentTimelineTone;
  readonly tag: string;
}

const ACTIVITY_KINDS: Readonly<Record<HostedActivityKind, ActivityKindShown>> = {
  auto: { icon: "server", tag: "Automático", tone: "auto" },
  change: { icon: "pencil", tag: "Cambio", tone: "change" },
  chat: { icon: "chat", tag: "Charla", tone: "chat" },
  refused: { icon: "slash", tag: "Rechazado", tone: "alert" },
  run: { icon: "clock", tag: "Programada", tone: "plain" },
  sent: { icon: "send", tag: "Enviado", tone: "sent" },
};

export { ACTIVITY_KINDS };
