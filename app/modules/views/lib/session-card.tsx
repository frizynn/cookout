import { IconActionButton } from "../../design-system/controls.tsx";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { SessionList } from "../../board/index.ts";
import type { SessionView } from "../../logins/index.ts";
import { Tag } from "../../design-system/content.tsx";
import { sessionDetail } from "./sessions-words.ts";
import { useCallback } from "react";

const TEXT = { current: "This browser", revoke: "Revoke" } as const;

interface SessionCardProps {
  readonly session: SessionView;
  readonly sessionList: SessionList;
}

export function SessionCard(props: SessionCardProps): ReactNode {
  const { session, sessionList } = props;
  const handleRevoke = useCallback(() => {
    sessionList.askRevoke(session);
  }, [session, sessionList]);
  return (
    <PanelRow detail={sessionDetail(session)} group={session.where} title={session.where} wraps>
      {session.current && <Tag label={TEXT.current} />}
      <IconActionButton icon="revoke" label={TEXT.revoke} onClick={handleRevoke} />
    </PanelRow>
  );
}
