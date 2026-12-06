import { Alert, Muted, ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { SessionCard } from "./session-card.tsx";
import type { SessionList } from "../../board/index.ts";
import { SessionsConfirm } from "./sessions-confirm.tsx";
import { alertOf } from "./sessions-words.ts";
import { useSyncExternalStore } from "react";

const NONE = 0;

const TEXT = {
  info: "Each device or login link this person is logged in with. Revoke one to log that device out at once.",
  none: "No live sessions.",
  section: "Sessions",
} as const;

interface ProfilePersonSessionsProps {
  readonly sessionList: SessionList;
}

export function ProfilePersonSessions(props: ProfilePersonSessionsProps): ReactNode {
  const { sessionList } = props;
  const state = useSyncExternalStore(sessionList.subscribe, sessionList.snapshot);
  const failed = alertOf(state);
  const { sessions } = state;
  return (
    <ProfileSection info={TEXT.info} label={TEXT.section}>
      {sessions !== null && sessions.length === NONE && <Muted>{TEXT.none}</Muted>}
      {(sessions ?? []).map((session) => (
        <SessionCard key={session.id} session={session} sessionList={sessionList} />
      ))}
      {failed !== null && <Alert>{failed}</Alert>}
      <SessionsConfirm sessionList={sessionList} />
    </ProfileSection>
  );
}
