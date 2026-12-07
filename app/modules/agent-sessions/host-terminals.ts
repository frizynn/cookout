/**
 * A session's terminal, live, in the browser. The board never reaches a host, so a viewer's WebSocket waits on the
 * board while the host's reporter opens its own WebSocket to the board, and the board joins the two: every frame one
 * side sends reaches the other untouched. A binary frame is the terminal's bytes (the host's output, the viewer's
 * keys); a text frame is a `HostTerminalControl` as JSON.
 *
 * A viewer opens it with the size it draws at, `?cols=&rows=`. The board then tells the host's reporter, as an
 * `attach` ask, which stream to open, and the reporter claims it within `hostTerminalOpenSeconds`. Only the viewers who
 * may see the session (its owner or an admin) reach it; whether their keys reach the terminal is the host's call, as
 * the first `ready` frame says.
 */
/**
 * A text frame on a terminal stream: `resize`, the viewer's size in cells, each time it changes; `ready`, from the host once its terminal is attached, and whether it takes the viewer's keys; `closed`,
 * why the stream ended, from the host or the board.
 */
export type HostTerminalControl =
  | { readonly type: "resize"; readonly cols: number; readonly rows: number }
  | { readonly type: "ready"; readonly writable: boolean }
  | { readonly type: "closed"; readonly reason: string };

/**
 * `GET /v1/host-sessions/:host/:session/terminal?cols=&rows=`, upgraded to a WebSocket: a viewer who may see the
 * session watches and types in its terminal, drawn at `cols` by `rows` cells. 400 for a size outside 1 to
 * `hostTerminalMaxCells`, 404 `host_session_not_found` before the upgrade when the caller sees no such session, and
 * 403 `foreign_origin` when the page asking is another site's.
 */
export const hostTerminalPath = "/v1/host-sessions/:host/:session/terminal";

/**
 * `GET /v1/host-terminals/:stream`, upgraded to a WebSocket: the host's reporter claims the stream the board asked it
 * to open. 404 `host_terminal_not_found` before the upgrade when there is no such stream waiting for that reporter.
 */
export const hostTerminalClaimPath = "/v1/host-terminals/:stream";

/** How long a viewer's stream waits for the host's reporter to claim it: 10 seconds. */
export const hostTerminalOpenSeconds = 10;

/** The largest size in cells a viewer may ask for, each way. */
export const hostTerminalMaxCells = 1000;
