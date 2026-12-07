import type { InboxAlert, PublicId } from "../../sdk/index.ts";
import { alertTextOf, backTextOf, isLoginAlert, liveSessionOf, loginTextOf, sessionTextOf } from "./alert-text.ts";
import type { AlertGroup } from "./alert-groups.ts";
import { groupDetailOf } from "./alert-groups.ts";
import { useLoginSessions } from "./use-login-sessions.ts";
import { useTimeAgo } from "./use-time-ago.ts";

const ONE = 1;
const NO_TIME = "1970-01-01T00:00:00.000Z";

interface AlertShown {
  readonly title: string;
  readonly detail: string;
}

interface OneShown {
  readonly alert: InboxAlert;
  readonly raised: string;
  readonly back: string;
}

function oneShown({ alert, back, raised }: OneShown): AlertShown {
  if (isLoginAlert(alert)) {
    return { detail: `${raised}${sessionTextOf(alert)}`, title: loginTextOf(alert) };
  }
  return { detail: `${raised} · ${backTextOf({ ago: back, alert })}`, title: alertTextOf(alert) };
}

function backAtOf(alert: InboxAlert | null): string {
  if (alert === null) {
    return NO_TIME;
  }
  if ("backOnlineAt" in alert && typeof alert.backOnlineAt === "string") {
    return alert.backOnlineAt;
  }
  return alert.raisedAt;
}

function raisedAtOf(alert: InboxAlert | null): string {
  if (alert === null) {
    return NO_TIME;
  }
  return alert.raisedAt;
}

function onlyOf(group: AlertGroup): InboxAlert | null {
  const [only = null] = group.alerts;
  if (group.alerts.length !== ONE) {
    return null;
  }
  return only;
}

function useAlertShown(group: AlertGroup): AlertShown & { readonly live: readonly PublicId[] } {
  const only = onlyOf(group);
  const raised = useTimeAgo(raisedAtOf(only));
  const back = useTimeAgo(backAtOf(only));
  const live = useLoginSessions({ alerts: group.alerts, sessionOf: liveSessionOf });
  if (only === null) {
    return { detail: groupDetailOf(group), live, title: group.text };
  }
  return { ...oneShown({ alert: only, back, raised }), live };
}

export { useAlertShown };
