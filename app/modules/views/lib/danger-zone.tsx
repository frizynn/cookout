import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import { IdentityConfirm } from "./identity-confirm.tsx";
import { ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { RemovalButton } from "./removal-button.tsx";

const TEXT = { danger: "Danger zone", stopped: "Deactivation" } as const;

function labelOf(active: boolean): string {
  if (active) {
    return TEXT.danger;
  }
  return TEXT.stopped;
}

interface DangerZoneProps {
  readonly actions: IdentityActions;
  readonly identity: Identity;
  readonly deletable: boolean;
}

export function DangerZone(props: DangerZoneProps): ReactNode {
  const { actions, identity } = props;
  const active = identity.deactivated !== true;
  return (
    <>
      <ProfileSection danger={active} label={labelOf(active)}>
        <RemovalButton actions={actions} active={active} deletable={props.deletable} />
      </ProfileSection>
      <IdentityConfirm actions={actions} identity={identity} />
    </>
  );
}
