interface SessionRoute {
  readonly name: "session";
  readonly host: string;
  readonly session: string;
  readonly tab: "chat" | "terminal";
}

const SESSION = /^#\/sessions\/(?<host>[^/?]+)\/(?<session>[^/?]+)(?<terminal>\/terminal)?$/u;

function decoded(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}

function tabOf(found: string): SessionRoute["tab"] {
  if (found === "") {
    return "chat";
  }
  return "terminal";
}

function sessionMatch(hash: string): SessionRoute | false {
  if (!SESSION.test(hash)) {
    return false;
  }
  const host = decoded(hash.replace(SESSION, "$<host>"));
  const session = decoded(hash.replace(SESSION, "$<session>"));
  if (host === null || session === null) {
    return false;
  }
  return { host, name: "session", session, tab: tabOf(hash.replace(SESSION, "$<terminal>")) };
}

function sessionHref(route: SessionRoute): string {
  const base = `#/sessions/${encodeURIComponent(route.host)}/${encodeURIComponent(route.session)}`;
  if (route.tab === "terminal") {
    return `${base}/terminal`;
  }
  return base;
}

export { type SessionRoute, sessionHref, sessionMatch };
