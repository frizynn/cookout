/**
 * Asking a host about one of the harness sessions it reports, on the wire. The board never reaches a host: a viewer
 * asks the board, the board holds the ask for the host's reporter, which collects it on its own outgoing call, does it
 * on the host and answers. A viewer who may see the session (its owner or an admin) reads its transcript a page at a
 * time, reads its screen, sends it a message signed with the viewer's name, answers a prompt it waits on, or links it
 * to an agent so a mention of that agent reaches it.
 */
import type { HostSessionImage, HostSessionImagePart, HostSessionSentImage } from "./host-session-images.ts";
import type { HostedAnswer, HostedAsk } from "./hosted-agents.ts";
import type { HostSessionId } from "../presence/index.ts";
import type { IdentityName } from "../identities/index.ts";

declare const brand: unique symbol;

const ID_LENGTH = { maximum: 200, minimum: 1 } as const;

/** A transcript entry's ID, as its host gives it: 1–200 characters, stable while the transcript lasts. */
export type HostSessionEntryId = string & { readonly [brand]: "HostSessionEntryId" };

/** An ask's ID, which the board gives it so the reporter that collected it can answer it: 1–200 characters. */
export type HostSessionAskId = string & { readonly [brand]: "HostSessionAskId" };

/** What the board asks the host's reporter for a terminal stream: open stream `stream` at the viewer's size. */
export interface HostTerminalAttach {
  readonly kind: "attach";
  readonly stream: HostSessionAskId;
  readonly cols: number;
  readonly rows: number;
}

/** Who is in a transcript entry: the person, the harness, one of its tool calls, or a line the harness noted. */
export type HostSessionEntryRole = "person" | "agent" | "tool" | "note";

/** How a tool call ended, once its result is in: `ok`, or `error` when the tool failed. */
export type HostSessionToolStatus = "ok" | "error";

/**
 * A tool call as its host read it: the tool's name as the harness spells it (`Bash`, `mcp__railway__get-logs`), what
 * it did in a line, what it was given and what it answered (both clipped, secrets covered) and how it ended, each only
 * when the host knows it.
 */
export interface HostSessionToolCall {
  readonly name: string;
  readonly summary: string;
  readonly input?: string;
  readonly output?: string;
  readonly status?: HostSessionToolStatus;
}

/** One entry of a session's transcript, its secrets already covered by the host. */
export interface HostSessionEntry {
  readonly id: HostSessionEntryId;
  readonly role: HostSessionEntryRole;
  readonly text: string;
  /** When it was written, as the host's transcript says, if it does. */
  readonly at?: string;
  /** A `tool` entry's call, when its host reads it; `text` stays its one line for a host or viewer that doesn't. */
  readonly tool?: HostSessionToolCall;
  /** The images it saw or made, shown under it, when its host reads them. */
  readonly images?: readonly HostSessionImage[];
}

/** An image of a session's gallery: one of its images and the entry it is under. */
export interface HostSessionGalleryImage extends HostSessionImage {
  readonly entry: HostSessionEntryId;
}

/** A question a session asks, under its short header, taking one option or (`multiple`) any of them. */
export interface HostSessionQuestion {
  readonly question: string;
  readonly header: string;
  readonly multiple: boolean;
  readonly options: readonly { readonly label: string; readonly description: string }[];
}

/**
 * A prompt the session waits on, such as a permission it asks for, and the choices it offers. A host that reads more
 * also says which prompt it is (`ref`, to answer it and no other), its `kind`, the `tool` asking, what it asks to do in
 * full (`detail`: the command, the edit, the URL, the plan in markdown), the choice that takes the person's own words
 * (`typed`), and a question dialog's `questions`.
 */
export interface HostSessionPrompt {
  readonly question: string;
  readonly choices: readonly string[];
  readonly ref?: string;
  readonly kind?: "permission" | "question" | "plan" | "other";
  readonly tool?: string;
  readonly detail?: string;
  readonly typed?: string;
  readonly questions?: readonly HostSessionQuestion[];
}

/**
 * What a viewer asks about a session: `transcript`, the page of entries before `before` (the newest page without it);
 * `screen`, what its terminal shows now; `message`, text to send it, with the images pasted into it (`images`, the text then possibly empty), which its host saves beside the session for it to read; `answer`, a choice for the prompt it waits on
 * (with the person's words for its `typed` choice), or the picks for each of its questions, for prompt `prompt` only;
 * `register`, the agent a mention of which reaches it; `templates`, the templates its host can open; `run`, a new
 * terminal from one of those templates (with its task, if any) beside the session, owned by whoever asked; `shell`, a
 * new shell in the session's folder, owned by whoever asked; `folder`, the entries of one folder inside it (`""` for
 * the session's own); `file`, one file's text inside it, read-only; `stop`, Escape for the turn it runs (refused when
 * none runs); `images`, every image it saw or made, `image` one part of one (part 0 without `part`); and a bot's asks (`hosted-agents.ts`). The host decides who may read its folders and leaves out its secrets.
 */
export type HostSessionAsk =
  | { readonly kind: "transcript"; readonly before?: string }
  | { readonly kind: "screen" }
  | { readonly kind: "message"; readonly text: string; readonly images?: readonly HostSessionSentImage[] }
  | { readonly kind: "answer"; readonly choice: string; readonly prompt?: string; readonly text?: string }
  | { readonly kind: "answer"; readonly picks: readonly (readonly string[])[]; readonly prompt: string }
  | { readonly kind: "register"; readonly agent: IdentityName }
  | { readonly kind: "templates" }
  | { readonly kind: "run"; readonly template: string; readonly task?: string }
  | { readonly kind: "shell" }
  | { readonly kind: "folder"; readonly path: string }
  | { readonly kind: "file"; readonly path: string }
  | { readonly kind: "stop" }
  | { readonly kind: "images" }
  | { readonly kind: "image"; readonly ref: string; readonly part?: number }
  | HostedAsk;

/**
 * How a session runs, as its host last read it from the session's own record: its model, its effort and its permission
 * mode, each a short label, and each left out when the host can't tell (a shell has none of them).
 */
export interface HostSessionSettings {
  readonly model?: string;
  readonly effort?: string;
  readonly permissions?: string;
}

/** How much of one of the account's usage windows is used (0-100), and when it resets. */
export interface HostSessionUsage {
  readonly percent: number;
  readonly resetsAt: string;
}

/** How full a session's context is: the share used (0-100), the tokens in it and the window's size. */
export interface HostSessionContext {
  readonly percent: number;
  readonly tokens: number;
  readonly size: number;
}

/** A session's turn: running, running only background work it started, waiting on a person, or at rest. */
export type HostSessionTurn = "working" | "background" | "waiting" | "idle";

/** Background work a session started and hasn't heard back from: an agent or a command, by its host's handle and name. */
export interface HostSessionTask {
  readonly task: string;
  readonly name: string;
}

/**
 * How a session stands now, each part only when its host can tell: its context and the account's 5-hour and 7-day
 * limits, the goal it works toward, its background work, its turn (and what it waits for), and until when a usage
 * limit holds it.
 */
export interface HostSessionStatus {
  readonly context?: HostSessionContext;
  readonly limits?: { readonly fiveHour?: HostSessionUsage; readonly sevenDay?: HostSessionUsage };
  readonly goal?: string;
  readonly tasks?: readonly HostSessionTask[];
  readonly turn?: HostSessionTurn;
  readonly waitingFor?: string;
  readonly limitedUntil?: string;
}

/** One entry of a folder inside a session's folder: a folder, or a file with its size. */
export interface HostSessionFolderEntry {
  readonly name: string;
  readonly folder: boolean;
  readonly bytes?: number;
}

/** A template a host can open a terminal from: its name and what it starts. */
export interface HostSessionTemplate {
  readonly name: string;
  readonly description: string;
}

/**
 * A host's answer: `transcript`, a page oldest first with the cursor of the page before it (none at the start), the
 * prompt the session waits on, if any, how the session runs (`settings`) and how it stands now (`status`), as far as
 * the host can tell; `screen`, its
 * terminal's text; `done`, a message, answer or link carried out; `refused`, why the host didn't (the session is gone,
 * or doesn't take messages); `templates`, the templates it can open; `started`, the session a `run` or `shell` opened;
 * `folder` and `file`, what was read of the session's folder (`clipped` when the host left some out for size);
 * `images`, its gallery; `image`, one part of an image's bytes in base64, `parts` in all; and a bot's answers.
 */
export type HostSessionAnswer =
  | {
      readonly kind: "transcript";
      readonly entries: readonly HostSessionEntry[];
      readonly before?: string;
      readonly waiting?: HostSessionPrompt;
      readonly settings?: HostSessionSettings;
      readonly status?: HostSessionStatus;
    }
  | { readonly kind: "screen"; readonly text: string }
  | { readonly kind: "done" }
  | { readonly kind: "refused"; readonly reason: string }
  | { readonly kind: "templates"; readonly templates: readonly HostSessionTemplate[] }
  | { readonly kind: "started"; readonly session: HostSessionId }
  | {
      readonly kind: "folder";
      readonly path: string;
      readonly entries: readonly HostSessionFolderEntry[];
      readonly clipped?: boolean;
    }
  | { readonly kind: "file"; readonly path: string; readonly text: string; readonly clipped?: boolean }
  | { readonly kind: "images"; readonly images: readonly HostSessionGalleryImage[] }
  | HostSessionImagePart
  | HostedAnswer;

/** A mention of the agent a session is linked to, carried to its host to hand the session. */
export interface HostSessionWake {
  readonly kind: "wake";
  readonly channel: string;
  readonly message: string;
  readonly text: string;
}

/** An ask as the host's reporter collects it: its ID to answer, the session, who asked and what. */
export interface CollectedHostSessionAsk {
  readonly id: HostSessionAskId;
  readonly session: HostSessionId;
  readonly from: IdentityName;
  readonly fromName: string;
  readonly ask: HostSessionAsk | HostSessionWake | HostTerminalAttach;
}

/** The answer to `GET /v1/host-sessions/:host/asks`: the asks waiting for the host, oldest first, maybe none. */
export interface CollectHostSessionAsksResponse {
  readonly asks: readonly CollectedHostSessionAsk[];
}

/** The answer to `PUT /v1/host-session-asks/:ask`. */
export interface AnswerHostSessionAskResponse {
  readonly answered: boolean;
}

/**
 * `POST /v1/host-sessions/:host/:session/asks`: a viewer who may see the session asks its host, and waits up to
 * `hostSessionAskSeconds` for the answer. 404 `host_session_not_found` when the caller sees no such session, 504
 * `host_unreachable` when its host doesn't answer in time, 422 `host_session_refused` when it refuses.
 */
export const hostSessionAsksPath = "/v1/host-sessions/:host/:session/asks";

/**
 * `GET /v1/host-sessions/:host/asks`: the host's reporter collects the asks for the sessions it reports on that host,
 * waiting up to `hostSessionCollectSeconds` for one when there are none.
 */
export const hostSessionCollectPath = "/v1/host-sessions/:host/asks";

/** `PUT /v1/host-session-asks/:ask`: the reporter that collected an ask answers it, once. */
export const hostSessionAnswerPath = "/v1/host-session-asks/:ask";

/** How long a viewer waits for a host to answer: 10 seconds. */
export const hostSessionAskSeconds = 10;

/** How long a reporter's collect waits for an ask: 25 seconds. */
export const hostSessionCollectSeconds = 25;

/** The limits of an ask and an answer: a message's and an entry's longest text, a page's entries, a screen's text, a setting's label. */
export const hostSessionAskRules = {
  choice: 200,
  cursor: 200,
  entries: 50,
  entry: 20_000,
  folderEntries: 500,
  gallery: 200,
  imagePart: 1_000_000,
  imageParts: 20,
  images: 8,
  message: 4000,
  path: 1000,
  screen: 200_000,
  setting: 80,
  tasks: 20,
  templates: 50,
} as const;

/**
 * Whether `value` has an ask ID's length.
 *
 * @param value The text to check.
 * @returns Whether it is a `HostSessionAskId`.
 */
export function isHostSessionAskId(value: string): value is HostSessionAskId {
  return value.length >= ID_LENGTH.minimum && value.length <= ID_LENGTH.maximum;
}

/**
 * Whether `value` has a transcript entry ID's length.
 *
 * @param value The text to check.
 * @returns Whether it is a `HostSessionEntryId`.
 */
export function isHostSessionEntryId(value: string): value is HostSessionEntryId {
  return value.length >= ID_LENGTH.minimum && value.length <= ID_LENGTH.maximum;
}
