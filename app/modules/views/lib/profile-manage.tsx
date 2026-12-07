import type { Identity, IdentityName } from "../../sdk/index.ts";
import { deletableBy, ownLoginLinkBy, transferableBy } from "./profile-rights.ts";
import { AdminToggle } from "./admin-toggle.tsx";
import { DangerZone } from "./danger-zone.tsx";
import type { Identities } from "../../composer/index.ts";
import { ManageActions } from "./manage-actions.tsx";
import { OfflineAlertsSwitch } from "./offline-alerts-switch.tsx";
import { OwnLoginLink } from "./own-login-link.tsx";
import { ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = {
  info: "Changes to the identity itself: whether its owner gets an alert when it goes offline, making it a feeder that only posts, deactivating it (its messages stay) or handing it to another person.",
  section: "Manage",
} as const;

function ownAgentOf(identity: Identity, me: IdentityName): boolean {
  return identity.kind === "agent" && identity.owner === me && identity.deactivated !== true;
}

function alertsOn(identity: Identity): boolean {
  return identity.kind !== "agent" || identity.offlineAlerts !== false;
}

interface ProfileManageProps {
  readonly actionable: boolean;
  readonly identities: Identities;
  readonly identity: Identity;
  readonly me: IdentityName;
}

export function ProfileManage(props: ProfileManageProps): ReactNode {
  const { identities, identity, me } = props;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const viewing = { identity, listed, me };
  const actions = identities.actions(identity.name);
  return (
    <>
      <ProfileSection info={TEXT.info} label={TEXT.section}>
        <AdminToggle identities={identities} identity={identity} me={me} />
        {ownAgentOf(identity, me) && (
          <OfflineAlertsSwitch actions={identities.actions(identity.name)} on={alertsOn(identity)} />
        )}
        {props.actionable && (
          <ManageActions actions={actions} identity={identity} listed={listed} transfer={transferableBy(viewing)} />
        )}
        {ownLoginLinkBy(viewing) && <OwnLoginLink actions={actions} name={identity.name} />}
      </ProfileSection>
      {props.actionable && <DangerZone actions={actions} deletable={deletableBy(viewing)} identity={identity} />}
    </>
  );
}
