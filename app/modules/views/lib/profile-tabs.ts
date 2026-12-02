import type { Identity, IdentityName } from "../../sdk/index.ts";
import {
  actionableBy,
  descriptionEditableBy,
  manageShownTo,
  namesEditableBy,
  sessionsOverseenBy,
  triggerEditableBy,
} from "./profile-rights.ts";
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

function editsSomeOf(viewing: Viewing): boolean {
  return namesEditableBy(viewing) || descriptionEditableBy(viewing) || triggerEditableBy(viewing);
}

function settingsShownTo(viewing: Viewing): boolean {
  const keys = actionableBy(viewing) && viewing.identity.kind === "agent";
  return editsSomeOf(viewing) || manageShownTo(viewing) || keys;
}

function activityShownTo(viewing: Viewing): boolean {
  return triggerEditableBy(viewing) || sessionsOverseenBy(viewing);
}

export function profileTabs(viewing: Viewing): readonly PanelTab[] {
  const tabs: PanelTab[] = ["overview"];
  if (settingsShownTo(viewing)) {
    tabs.push("settings");
  }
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
