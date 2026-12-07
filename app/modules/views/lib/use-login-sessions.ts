import type { InboxAlert, LoginAlert, PublicId } from "../../sdk/index.ts";
import { isLoginAlert } from "./alert-text.ts";
import { useMemo } from "react";

interface LoginSessionsOf {
  readonly alerts: readonly InboxAlert[];
  readonly sessionOf: (alert: LoginAlert) => PublicId | null;
}

function sessionsIn({ alerts, sessionOf }: LoginSessionsOf): readonly PublicId[] {
  const sessions: PublicId[] = [];
  for (const alert of alerts) {
    if (isLoginAlert(alert)) {
      const session = sessionOf(alert);
      if (session !== null) {
        sessions.push(session);
      }
    }
  }
  return sessions;
}

function useLoginSessions({ alerts, sessionOf }: LoginSessionsOf): readonly PublicId[] {
  return useMemo(() => sessionsIn({ alerts, sessionOf }), [alerts, sessionOf]);
}

export { useLoginSessions };
