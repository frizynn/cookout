import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import { IdentityConfirm } from "./identity-confirm.tsx";
import { PanelRow } from "../../design-system/layout.tsx";
import { ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { RevokeButton } from "./revoke-button.tsx";
import { sessionText } from "./session-text.ts";
import { useSyncExternalStore } from "react";

const TEXT = {
  info: "The connection the agent's harness holds to the board while it works. Revoke ends it at once; the agent can join again later.",
  row: "Agent session",
  section: "Session",
} as const;

interface ProfileSessionProps {
  readonly actions: IdentityActions;
  readonly identity: Identity;
}

export function ProfileSession(props: ProfileSessionProps): ReactNode {
  const { actions } = props;
  const state = useSyncExternalStore(actions.subscribeToSessions, actions.snapshot);
  if (state.sessions === null) {
    return null;
  }
  return (
    <ProfileSection info={TEXT.info} label={TEXT.section}>
      <PanelRow detail={sessionText(state.sessions)} title={TEXT.row} wraps>
        {props.identity.deactivated !== true && <RevokeButton actions={actions} />}
      </PanelRow>
      <IdentityConfirm actions={actions} identity={props.identity} />
    </ProfileSection>
  );
}
