import type { ChannelFound } from "./use-channel-found.ts";
import type { ChannelName } from "../../sdk/index.ts";
import type { PanelRouting } from "./use-panel-routing.ts";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { isAdmin } from "./is-admin.ts";
import { useChannelAgents } from "./use-channel-agents.ts";
import { useChannelFound } from "./use-channel-found.ts";
import { useMemo } from "react";
import { usePanelRouting } from "./use-panel-routing.ts";

interface ChannelPanelState {
  readonly channel: ChannelName;
  readonly found: ChannelFound;
  readonly routing: PanelRouting;
  readonly admin: boolean;
  readonly agents: readonly SidebarAgent[];
}

interface ChannelPanelOf {
  readonly channel: ChannelName;
  readonly me: string;
}

function useChannelPanel({ channel, me }: ChannelPanelOf): ChannelPanelState {
  const found = useChannelFound(channel);
  const routing = usePanelRouting({ channel, found: found.channel });
  const { owner, fallback } = routing.fields;
  const routed = useMemo(() => [owner, fallback].filter((name) => name !== ""), [owner, fallback]);
  const agents = useChannelAgents({ channel, routed });
  const admin = isAdmin({ identities: agents.listed, me });
  return { admin, agents: agents.inChannel, channel, found, routing };
}

export { type ChannelPanelState, useChannelPanel };
