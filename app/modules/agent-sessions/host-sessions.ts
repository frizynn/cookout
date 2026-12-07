/**
 * Harness sessions a host reports, on the wire: the routes a host reports them with and the board lists them with,
 * and their requests and answers. The listed session and its event are in `presence`, as a live state; they reuse an agent
 * session's words: a host, an owner who is a human, and a session URL.
 */
import type { HostSessionId, ListedHostSession } from "../presence/index.ts";
import type { IsoTime } from "../time/index.ts";

const NO_LENGTH = 0;

interface HostSession extends Omit<ReportedHostSession, "owner"> {
  readonly owner?: string;
}

/** A reported harness session's state. */
export type HostSessionState = ListedHostSession["state"];

/** A harness session as a report holds it once read: its owner, if any, is a human's name. */
export type ReportedHostSession = Omit<ListedHostSession, "host" | "reportedAt" | "reportedBy">;

/**
 * The body of `PUT /v1/host-sessions/:host`: every session on the host now, an empty list clearing it. A session left
 * without an owner is the reporter's, or no one's from an admin's reporter.
 */
export interface ReportHostSessionsRequest {
  readonly sessions: readonly HostSession[];
}

/** The answer to a host's report: how many sessions it holds and when it lapses unless sent again. */
export interface ReportHostSessionsResponse {
  readonly host: string;
  readonly sessions: number;
  readonly expiresAt: IsoTime;
}

/** The answer to `GET /v1/host-sessions`, by host and then name. */
export interface ListHostSessionsResponse {
  readonly hostSessions: readonly ListedHostSession[];
}

/**
 * `PUT /v1/host-sessions/:host`: a host reports every harness session running on it now, replacing what the same
 * reporter last said for that host. The report lasts `hostSessionsLifetimeSeconds` unless sent again, so a host whose
 * reporter stops leaves the list on its own. Two reporters never overwrite each other, even for one host name. An
 * admin, or an agent an admin owns, may name any human as a session's owner; anyone else reports only their own
 * sessions (the caller, or an agent's owner): a session left without an owner is theirs, and naming another is 403
 * `not_owner`.
 */
export const hostSessionsReportPath = "/v1/host-sessions/:host";

/**
 * `GET /v1/host-sessions`: the reported harness sessions the caller may see: an admin sees all, a human the sessions
 * they own, an agent those it reported. A session with no owner is an admin's to see.
 */
export const hostSessionsPath = "/v1/host-sessions";

/** How long a host's report lasts unless sent again: 90 seconds. */
export const hostSessionsLifetimeSeconds = 90;

/** What a reported harness session is doing: `working` on a turn, `waiting` for a person, or `done` and idle. */
export const hostSessionStates = ["working", "waiting", "done"] as const satisfies readonly HostSessionState[];

/** The limits of a host's report: sessions per report and each text's longest length. */
export const hostSessionRules = {
  background: 200,
  folder: 1024,
  group: 120,
  id: 64,
  name: 120,
  sessions: 200,
} as const;

/**
 * Whether `value` has a host session ID's length.
 *
 * @param value The text to check.
 * @returns Whether it is a `HostSessionId`.
 */
export function isHostSessionId(value: string): value is HostSessionId {
  return value.length > NO_LENGTH && value.length <= hostSessionRules.id;
}
