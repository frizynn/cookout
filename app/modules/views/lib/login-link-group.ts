import type { InboxAlert, LoginAlert } from "../../sdk/index.ts";
import { isLoginAlert, liveSessionOf } from "./alert-text.ts";

const TITLE = "You signed in with a login link";
const SENT = "sent a login link";
const ONE = 1;

function isLoginLink(alert: InboxAlert): alert is LoginAlert {
  if (!isLoginAlert(alert)) {
    return false;
  }
  const { login } = alert;
  if (login.kind === "new session") {
    return login.via === "login link";
  }
  return login.act === SENT && !("admin" in login);
}

function plural(count: number, one: string, many: string): string {
  if (count === ONE) {
    return `${String(count)} ${one}`;
  }
  return `${String(count)} ${many}`;
}

function distinct(values: readonly string[]): readonly string[] {
  return [...new Set(values.filter((value) => value !== ""))];
}

type NewSession = Extract<LoginAlert["login"], { readonly kind: "new session" }>;

const NONE = 0;

function sessionsOf(alerts: readonly LoginAlert[]): readonly NewSession[] {
  const sessions: NewSession[] = [];
  for (const { login } of alerts) {
    if (login.kind === "new session") {
      sessions.push(login);
    }
  }
  return sessions;
}

function loginLinkDetailOf({
  alerts,
  span,
}: {
  readonly alerts: readonly LoginAlert[];
  readonly span: string;
}): string {
  const sessions = sessionsOf(alerts);
  const wheres = distinct(sessions.map(({ where }) => where)).join(" and ");
  const ips = distinct(sessions.map(({ clientIp = "" }) => clientIp)).join(", ");
  const live = alerts.filter((alert) => liveSessionOf(alert) !== null).length;
  const sent = alerts.length - sessions.length;
  const counts = [plural(live, "session live", "sessions live")];
  if (sent > NONE) {
    counts.push(`${plural(sent, "link", "links")} sent from the server console`);
  }
  return [wheres, ips, span, counts.join(" · ")].filter((part) => part !== "").join(" · ");
}

export { TITLE as LOGIN_LINK_TITLE, isLoginLink, loginLinkDetailOf };
