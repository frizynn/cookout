import { HOME } from "./use-sidebar-state.ts";
import type { InboxShown } from "../../design-system/layout.tsx";
import type { Route } from "../../paths/index.ts";
import type { SidebarCounts } from "./use-unread-levels.ts";
import { useMemo } from "react";
import { useSidebarCounts } from "./use-unread-levels.ts";

interface SidebarInboxOptions {
  readonly me: string;
  readonly route: Route;
}

interface SidebarInbox {
  readonly channels: SidebarCounts["channels"];
  readonly inbox: InboxShown;
}

function useSidebarInbox({ me, route }: SidebarInboxOptions): SidebarInbox {
  const { channels, inbox } = useSidebarCounts({ me });
  const current = route.name === "inbox" || route.name === "inbox-done";
  return useMemo(
    () => ({ channels, inbox: { current, forYou: inbox.forYou, href: HOME, unread: inbox.activity } }),
    [channels, current, inbox.activity, inbox.forYou],
  );
}

export { useSidebarInbox };
