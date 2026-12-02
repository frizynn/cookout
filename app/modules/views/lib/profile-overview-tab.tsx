import type { Identity, IdentityName } from "../../sdk/index.ts";
import { actionableBy, descriptionOf } from "./profile-rights.ts";
import type { Composer } from "../../composer/index.ts";
import { ProfileDetails } from "./profile-details.tsx";
import { ProfileSession } from "./profile-session.tsx";
import { ProfileWho } from "./profile-who.tsx";
import type { ReactNode } from "react";
import type { usePresences } from "./use-presence.ts";
import { useSyncExternalStore } from "react";

interface ProfileOverviewTabProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
  readonly presences: ReturnType<typeof usePresences>;
}

export function ProfileOverviewTab(props: ProfileOverviewTabProps): ReactNode {
  const { identities } = props.composer;
  const { identity, me } = props;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const sessionShown = identity.kind === "agent" && actionableBy({ identity, listed, me });
  return (
    <>
      <ProfileWho identity={identity} presences={props.presences} />
      <ProfileDetails description={descriptionOf(identity)} identity={identity} />
      {sessionShown && (
        <ProfileSession actions={identities.actions(identity.name)} active={identity.deactivated !== true} />
      )}
    </>
  );
}
