import type { Identity, IdentityName } from "../../sdk/index.ts";
import { sessionsOverseenBy, triggerEditableBy } from "./profile-rights.ts";
import type { Composer } from "../../composer/index.ts";
import { ProfileLastCall } from "./profile-last-call.tsx";
import { ProfilePersonSessions } from "./profile-person-sessions.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

interface ProfileActivityTabProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
}

export function ProfileActivityTab(props: ProfileActivityTabProps): ReactNode {
  const { composer, identity, me } = props;
  const { identities } = composer;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  return (
    <>
      {triggerEditableBy({ identity, me }) && <ProfileLastCall settings={composer.trigger(identity.name)} />}
      {sessionsOverseenBy({ identity, listed, me }) && (
        <ProfilePersonSessions sessionList={identities.sessionList(identity.name)} />
      )}
    </>
  );
}
