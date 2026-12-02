import type { ChannelName, Identity } from "../../sdk/index.ts";
import { isListedAgent, sidebarAgentOf } from "./use-sidebar-agents.ts";
import { useBoardStore, useChannelPage } from "./use-board.ts";
import { useMemo, useSyncExternalStore } from "react";
import type { ChannelMessagesState } from "../../board/index.ts";
import type { SidebarAgent } from "./use-sidebar-agents.ts";
import { identityList } from "../../board/index.ts";
import { usePresences } from "./use-presence.ts";

interface ChannelAgents {
  readonly listed: readonly Identity[];
  readonly inChannel: readonly SidebarAgent[];
}

interface Named {
  readonly routed: readonly string[];
  readonly page: ChannelMessagesState;
}

function namesIn({ page, routed }: Named): ReadonlySet<string> {
  const names = new Set(routed);
  if (page.status !== "loaded") {
    return names;
  }
  for (const message of page.messages) {
    names.add(message.author.name);
    for (const replier of message.repliers) {
      names.add(replier.name);
    }
  }
  return names;
}

function useListedIdentities(): readonly Identity[] {
  const store = useBoardStore();
  return useSyncExternalStore(store.subscribeShowing("identities"), () => identityList(store.snapshot()));
}

interface ChannelAgentsOf {
  readonly channel: ChannelName;
  readonly routed: readonly string[];
}

function useChannelAgents({ channel, routed }: ChannelAgentsOf): ChannelAgents {
  const listed = useListedIdentities();
  const presences = usePresences();
  const page = useChannelPage(channel);
  const inChannel = useMemo(() => {
    const names = namesIn({ page, routed });
    return listed
      .filter((identity) => isListedAgent(identity) && names.has(identity.name))
      .map((identity) => sidebarAgentOf({ identity, presences }));
  }, [listed, page, presences, routed]);
  return { inChannel, listed };
}

export { type ChannelAgents, useChannelAgents };
