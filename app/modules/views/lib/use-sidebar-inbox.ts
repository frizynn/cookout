import { HOME } from "./use-sidebar-state.ts";
import type { InboxShown } from "../../design-system/layout.tsx";
import type { Route } from "../../paths/index.ts";
import type { SidebarCounts } from "./use-unread-levels.ts";
import { useMemo } from "react";
import { useOpenCount } from "./use-open-count.ts";
import { useSidebarCounts } from "./use-unread-levels.ts";

const NONE = 0;

interface SidebarInboxOptions {
  readonly me: string;
  readonly route: Route;
}

interface SidebarInbox {
  readonly channels: SidebarCounts["channels"];
  readonly inbox: InboxShown;
}

function useSidebarInbox({ me, route }: SidebarInboxOptions): SidebarInbox {
  const { channels } = useSidebarCounts({ me });
  const open = useOpenCount(me);
  const current = route.name === "inbox" || route.name === "inbox-done";
  return useMemo(
    () => ({ channels, inbox: { current, forYou: open, href: HOME, unread: NONE } }),
    [channels, current, open],
  );
}

export { useSidebarInbox };
