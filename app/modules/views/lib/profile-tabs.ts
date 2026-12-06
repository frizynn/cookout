import type { Identity, IdentityName } from "../../sdk/index.ts";
import { sessionsOverseenBy, triggerEditableBy } from "./profile-rights.ts";
import type { PanelTab } from "../../layout/index.ts";

interface Viewing {
  readonly identity: Identity;
  readonly listed: readonly Identity[];
  readonly me: IdentityName;
}

interface Offered {
  readonly tabs: readonly PanelTab[];
  readonly open: PanelTab;
}

function activityShownTo(viewing: Viewing): boolean {
  return triggerEditableBy(viewing) || sessionsOverseenBy(viewing);
}

export function profileTabs(viewing: Viewing): readonly PanelTab[] {
  const tabs: PanelTab[] = ["overview"];
  if (activityShownTo(viewing)) {
    tabs.push("activity");
  }
  return tabs;
}

export function shownTab({ open, tabs }: Offered): PanelTab {
  if (tabs.includes(open)) {
    return open;
  }
  return "overview";
}
