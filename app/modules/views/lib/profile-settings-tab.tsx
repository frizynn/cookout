import type { Identity, IdentityName } from "../../sdk/index.ts";
import { actionableBy, keysMadeBy, manageShownTo } from "./profile-rights.ts";
import type { Composer } from "../../composer/index.ts";
import { KeysSection } from "./keys-section.tsx";
import { ProfileGeneral } from "./profile-general.tsx";
import { ProfileManage } from "./profile-manage.tsx";
import { ProfileTrigger } from "./profile-trigger.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

interface ProfileSettingsTabProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
}

export function ProfileSettingsTab(props: ProfileSettingsTabProps): ReactNode {
  const { composer, identity, me } = props;
  const { identities } = composer;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const viewing = { identity, listed, me };
  const actionable = actionableBy(viewing);
  const keysShown = actionable && identity.kind === "agent" && identity.deactivated !== true;
  return (
    <>
      <ProfileGeneral composer={composer} identity={identity} me={me} />
      <ProfileTrigger composer={composer} identity={identity} me={me} />
      {keysShown && <KeysSection identities={identities} makes={keysMadeBy(viewing)} name={identity.name} />}
      {manageShownTo(viewing) && (
        <ProfileManage actionable={actionable} identities={identities} identity={identity} me={me} />
      )}
    </>
  );
}
