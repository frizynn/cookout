import type { IdentityActions } from "../../composer/index.ts";
import type { ListedAgentSession } from "../../sdk/index.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import { ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { RevokeButton } from "./revoke-button.tsx";
import { sessionText } from "./session-text.ts";
import { useSyncExternalStore } from "react";

const TEXT = {
  loading: "Loading…",
  row: "Agent session",
  section: "Session",
} as const;

interface ProfileSessionProps {
  readonly actions: IdentityActions;
  readonly active: boolean;
}

function detailOf(sessions: readonly ListedAgentSession[] | null): string {
  if (sessions === null) {
    return TEXT.loading;
  }
  return sessionText(sessions);
}

export function ProfileSession(props: ProfileSessionProps): ReactNode {
  const { actions } = props;
  const state = useSyncExternalStore(actions.subscribeToSessions, actions.snapshot);
  const detail = detailOf(state.sessions);
  return (
    <ProfileSection label={TEXT.section}>
      <PanelRow detail={detail} title={TEXT.row} wraps>
        {props.active && <RevokeButton actions={actions} />}
      </PanelRow>
    </ProfileSection>
  );
}
