import type { PublicId } from "../../sdk/index.ts";
import type { SessionView } from "../../logins/index.ts";

const ONE = 1;

interface RevokeBodyOf {
  readonly live: readonly PublicId[];
  readonly sessions: readonly SessionView[] | null;
}

function countOf(count: number): string {
  if (count === ONE) {
    return "1 session";
  }
  return `${String(count)} sessions`;
}

function revokeBodyOf({ live, sessions }: RevokeBodyOf): string {
  const ends = `This ends ${countOf(live.length)}.`;
  if (sessions === null) {
    return `${ends} If one of them is this browser's, you'll be logged out here.`;
  }
  const here = sessions.some((session) => session.current && live.includes(session.id));
  if (here) {
    return `${ends} One of them is this browser's session: you'll be logged out here.`;
  }
  return `${ends} This browser's session isn't one of them, so you stay logged in here.`;
}

export { revokeBodyOf };
