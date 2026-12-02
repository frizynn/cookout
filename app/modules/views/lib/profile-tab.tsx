import type { Identity, IdentityName } from "../../sdk/index.ts";
import type { Composer } from "../../composer/index.ts";
import type { PanelTab } from "../../layout/index.ts";
import { ProfileActivityTab } from "./profile-activity-tab.tsx";
import { ProfileOverviewTab } from "./profile-overview-tab.tsx";
import { ProfileSettingsTab } from "./profile-settings-tab.tsx";
import type { ReactNode } from "react";
import type { usePresences } from "./use-presence.ts";

interface ProfileTabProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
  readonly presences: ReturnType<typeof usePresences>;
  readonly tab: PanelTab;
}

export function ProfileTab(props: ProfileTabProps): ReactNode {
  const { composer, identity, me } = props;
  if (props.tab === "settings") {
    return <ProfileSettingsTab composer={composer} identity={identity} me={me} />;
  }
  if (props.tab === "activity") {
    return <ProfileActivityTab composer={composer} identity={identity} me={me} />;
  }
  return <ProfileOverviewTab composer={composer} identity={identity} me={me} presences={props.presences} />;
}
