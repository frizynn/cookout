import type { Identity, IdentityName } from "../../sdk/index.ts";
import { profileTabs, shownTab } from "./profile-tabs.ts";
import type { Composer } from "../../composer/index.ts";
import type { Layout } from "../../layout/index.ts";
import { PanelStack } from "../../design-system/layout.tsx";
import { ProfileTab } from "./profile-tab.tsx";
import type { ReactNode } from "react";
import { SidePanelTabs } from "./side-panel-tabs.tsx";
import type { usePresences } from "./use-presence.ts";
import { useSyncExternalStore } from "react";

const TEXT = { tabs: "Profile tabs" } as const;

const ONE = 1;

interface ProfileEntryProps {
  readonly composer: Composer;
  readonly layout: Layout;
  readonly me: IdentityName;
  readonly identity: Identity;
  readonly presences: ReturnType<typeof usePresences>;
}

export function ProfileEntry(props: ProfileEntryProps): ReactNode {
  const { composer, identity, layout, me } = props;
  const listed = useSyncExternalStore(composer.identities.subscribe, composer.identities.snapshot);
  const { panelTab } = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const tabs = profileTabs({ identity, listed, me });
  const tab = shownTab({ open: panelTab, tabs });
  return (
    <>
      {tabs.length > ONE && <SidePanelTabs label={TEXT.tabs} layout={layout} tab={tab} tabs={tabs} />}
      <PanelStack>
        <ProfileTab composer={composer} identity={identity} me={me} presences={props.presences} tab={tab} />
      </PanelStack>
    </>
  );
}
