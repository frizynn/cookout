import type { Identity, IdentityName } from "../../sdk/index.ts";
import type { Composer } from "../../composer/index.ts";
import { ProfileDetails } from "./profile-details.tsx";
import { ProfileHead } from "./profile-head.tsx";
import { ProfileSession } from "./profile-session.tsx";
import { ProfileSettings } from "./profile-settings.tsx";
import type { ReactNode } from "react";
import { actionableBy } from "./profile-rights.ts";
import type { usePresences } from "./use-presence.ts";
import { useSyncExternalStore } from "react";

interface ProfileOverviewTabProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
  readonly presences: ReturnType<typeof usePresences>;
}

export function ProfileOverviewTab(props: ProfileOverviewTabProps): ReactNode {
  const { composer, identity, me } = props;
  const { identities } = composer;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const sessionShown = identity.kind === "agent" && actionableBy({ identity, listed, me });
  return (
    <>
      <ProfileHead composer={composer} identity={identity} me={me} presences={props.presences} />
      <ProfileDetails composer={composer} identity={identity} me={me} />
      {sessionShown && <ProfileSession actions={identities.actions(identity.name)} identity={identity} />}
      <ProfileSettings composer={composer} identity={identity} me={me} />
    </>
  );
}
