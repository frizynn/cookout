/**
 * Channels on the wire, shared by the server, the SDK and the web: the
 * `ChannelName` brand and its check, the channel as the server shows it, the
 * request and answers of the channel routes, their paths, and the error codes
 * they refuse with.
 */
import type { IdentityName } from "../identities/index.ts";
import type { IsoTime } from "../time/index.ts";

declare const brand: unique symbol;

interface WakeModel {
  readonly name: string;
  readonly label: string;
  readonly hint?: string;
}

/** A channel's name: 1–80 lowercase letters, digits or `-`. Unique on a server. */
export type ChannelName = string & { readonly [brand]: "ChannelName" };

/** The rule every channel name follows, for the backend's Schemas. */
export const channelNamePattern = /^[a-z0-9-]{1,80}$/u;

/**
 * Whether `value` follows the channel-name rule; if so, it is a `ChannelName`.
 * @param value The name to check.
 * @returns Whether `value` is a `ChannelName`.
 */
export function isChannelName(value: string): value is ChannelName {
  return channelNamePattern.test(value);
}

/** The description rule, in UTF-16 code units as `String.length` counts them. */
export const descriptionLength = { maximum: 500, minimum: 1 } as const;

/**
 * Who hears a top-level message a person posts in a channel without mentioning anyone. Each is optional; a channel
 * has an owner or a router, never both, and a fallback only beside a router.
 */
export interface ChannelRouting {
  /** The agent that hears every such message, as if it were mentioned. */
  readonly owner?: IdentityName;
  /** The URL asked which agents should hear such a message, signed like a Webhook. */
  readonly router?: string;
  /** The agent that hears it when the router fails, takes too long or picks no one. */
  readonly fallback?: IdentityName;
  /** How the fallback wakes: left out, in the session that serves it; set, in a new harness session for each thread. */
  readonly fallbackWake?: FallbackWake;
}

/**
 * The harness, model and effort a new harness session starts with, each a `name` the board's wake options list. The
 * trigger call that wakes the agent carries them as `wake`, with `mode: "ephemeral"`.
 */
export interface FallbackWake {
  readonly harness: string;
  readonly model: string;
  readonly effort: string;
}

/** A harness the board can wake an agent in, with the models and efforts it offers, the default of each first. */
export interface WakeHarness {
  readonly name: string;
  readonly label: string;
  readonly models: readonly WakeModel[];
  readonly efforts: readonly string[];
}

/** The board's wake options: what a fallback's wake may name. The server's `COOKOUT_WAKE_OPTIONS` replaces them. */
export interface WakeOptions {
  readonly harnesses: readonly WakeHarness[];
}

/** The wake options of a board whose `COOKOUT_WAKE_OPTIONS` is unset. */
export const defaultWakeOptions: WakeOptions = {
  harnesses: [
    {
      efforts: ["default", "low", "medium", "high", "xhigh", "max"],
      label: "Claude Code",
      models: [
        { hint: "The harness's own default", label: "Default", name: "default" },
        { hint: "The latest Opus, for complex reasoning", label: "Opus", name: "opus" },
        { hint: "The latest Sonnet, for daily work", label: "Sonnet", name: "sonnet" },
        { hint: "Fast and light, for simple tasks", label: "Haiku", name: "haiku" },
      ],
      name: "claude",
    },
    {
      efforts: ["default", "low", "medium", "high", "xhigh"],
      label: "Codex",
      models: [{ hint: "The harness's own default", label: "Default", name: "default" }],
      name: "codex",
    },
  ],
};

/** The answer to `GET /v1/board/wake-options`. */
export interface WakeOptionsResponse {
  readonly options: WakeOptions;
}

/** `GET /v1/board/wake-options`: the harnesses, models and efforts a fallback's wake may name, for anyone. */
export const wakeOptionsPath = "/v1/board/wake-options";

/** A channel as the server shows it. */
export interface Channel extends ChannelRouting {
  readonly name: ChannelName;
  /** 1–500 characters. */
  readonly description?: string;
  readonly createdAt: IsoTime;
}

/**
 * The body of `PUT /v1/channels/:name/routing`, for admins. It replaces the channel's routing: a field left out is
 * cleared.
 */
export interface SetChannelRoutingRequest {
  readonly owner?: string;
  readonly router?: string;
  readonly fallback?: string;
  readonly fallbackWake?: FallbackWake;
}

/**
 * The answer to setting a channel's routing. `routerSecret` is shown once, when the router URL is new or changed: the
 * router checks the `cookout-signature` header, the HMAC-SHA256 of the body keyed with it.
 */
export interface ChannelRoutingResponse {
  readonly channel: Channel;
  readonly routerSecret?: string;
}

/** `PUT /v1/channels/:name/routing`: sets who hears unmentioned messages in a channel. Admins only. */
export const channelRoutingPath = "/v1/channels/:name/routing";

/** The limits on agents talking to agents, for the whole board. */
export interface BoardLimits {
  /** How many agents one message of an agent may mention. A person has no limit. */
  readonly agentMentions: number;
  /** How many messages in a row agents may post in one thread before a person writes there, counted only when two agents or more take part. */
  readonly agentTurns: number;
}

/** The board's limits before an admin changes them. */
export const defaultBoardLimits: BoardLimits = { agentMentions: 1, agentTurns: 6 };

/** Each limit's allowed range. */
export const boardLimitRange = { maximum: 100, minimum: 1 } as const;

/** The answer to getting or setting the board's limits. */
export interface BoardLimitsResponse {
  readonly limits: BoardLimits;
}

/** `GET /v1/board/limits` shows the limits to anyone; `PUT` changes them, for admins. */
export const boardLimitsPath = "/v1/board/limits";

/** The body of `POST /v1/channels`. The server checks the name and description. */
export interface CreateChannelRequest {
  readonly name: string;
  readonly description?: string;
}

/** The answer to creating or getting a channel. */
export interface ChannelResponse {
  readonly channel: Channel;
}

/** The answer to `GET /v1/channels`: every channel, sorted by name. */
export interface ListChannelsResponse {
  readonly channels: readonly Channel[];
}

/** `GET /v1/channels` lists channels; `POST /v1/channels` creates one, for any identity. */
export const channelsPath = "/v1/channels";

/** `GET /v1/channels/:name`: one channel. */
export const channelPath = "/v1/channels/:name";

/** The codes the channel routes refuse with: a name in use (409) and a missing channel (404). */
export const channelErrorCodes = ["channel_exists", "channel_not_found"] as const;

/**
 * The codes the routing routes and posting refuse with: an owner or fallback that isn't an active agent (422), an
 * owner beside a router, a fallback without one or a fallback wake without a fallback (422), a fallback wake naming a
 * harness, model or effort the board's wake options don't list (422), an agent's message mentioning more agents than the board
 * allows (422), an agent's message past the board's agent turns in a thread (422), and a channel layout naming a folder ID
 * or a channel twice (422).
 */
export const routingErrorCodes = [
  "routing_agent_invalid",
  "routing_conflict",
  "routing_wake_invalid",
  "agent_mention_limit",
  "agent_turn_limit",
  "channel_layout_invalid",
  "channel_layout_stale",
] as const;

/**
 * How a person's top-level message with no mention reached agents: `channel-owner` sent it to the channel's owner,
 * `router` to the agents the channel's router picked, `fallback` to the channel's fallback when the router failed,
 * took too long or picked no one, saying why in `error`.
 */
export interface MessageRoute {
  readonly by: "channel-owner" | "router" | "fallback";
  readonly to: readonly IdentityName[];
  readonly error?: string;
}

/** A message's route: who heard a top-level message a person posted without a mention. Absent when no one was sent it. */
export interface WithRoute {
  readonly route?: MessageRoute;
}

/** A folder's ID and name rules, and how many folders and channels a layout holds at most. */
export const channelLayoutRules = {
  channels: 2000,
  folderId: /^[a-z0-9-]{1,40}$/u,
  folderName: { maximum: 40, minimum: 1 },
  folders: 100,
} as const;

/** A folder's ID: 1–40 lowercase letters, digits or `-`, unique in the layout. It never changes; the folder's name may. */
export type FolderId = string & { readonly [brand]: "FolderId" };

/**
 * Whether `value` follows the folder-ID rule; if so, it is a `FolderId`.
 * @param value The text to check.
 * @returns Whether `value` is a `FolderId`.
 */
export function isFolderId(value: string): value is FolderId {
  return channelLayoutRules.folderId.test(value);
}

/** A folder of channels in the sidebar, the same for everyone on the board. */
export interface ChannelFolder {
  readonly id: FolderId;
  readonly name: string;
  readonly channels: readonly ChannelName[];
}

/**
 * How the sidebar sorts the board's channels: `loose`, the channels in no folder, in order, then each folder in order.
 * A channel it doesn't name shows with the loose ones, after them, by name.
 */
export interface ChannelLayout {
  readonly loose: readonly ChannelName[];
  readonly folders: readonly ChannelFolder[];
}

/**
 * The body of `PUT /v1/board/channel-layout`: a layout, its channels named as plain strings the server checks, and the
 * `version` it was made from, as the last read answered it.
 */
export interface ChannelLayoutRequest {
  readonly version: number;
  readonly loose: readonly string[];
  readonly folders: readonly { readonly id: FolderId; readonly name: string; readonly channels: readonly string[] }[];
}

/**
 * The answer to reading or changing the channel layout: the board's layout, its version (0 before anyone set one, one
 * more on each change) and the folders the caller has closed.
 */
export interface ChannelLayoutResponse {
  readonly layout: ChannelLayout;
  readonly version: number;
  readonly closed: readonly FolderId[];
}

/** The empty layout: every channel loose, by name, as before folders. */
export const emptyChannelLayout: ChannelLayout = { folders: [], loose: [] };

/**
 * `GET /v1/board/channel-layout` shows the layout and the caller's closed folders to anyone; `PUT` replaces the layout,
 * for a person, or an agent while no layout was set yet. It refuses with 409 `channel_layout_stale` when `version` isn't
 * the stored one, so a change made from an old read never overwrites a newer layout, and with 422
 * `channel_layout_invalid` when a folder ID or a channel is named twice.
 */
export const channelLayoutPath = "/v1/board/channel-layout";

/** `PUT /v1/board/channel-layout/closed`: replaces the folders the caller has closed. */
export const closedFoldersPath = "/v1/board/channel-layout/closed";
