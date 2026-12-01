import { Array as Arr, Effect } from "effect";
import type { ChannelLayout, ChannelLayoutResponse, ChannelName, FolderId } from "../../index.ts";
import { ChannelLayoutChangeSchema, ChannelLayoutResponseSchema, ClosedFoldersRequestSchema } from "./layout-wire.ts";
import { HttpServerRequest, HttpServerResponse } from "effect/http";
import { channelLayoutPath, closedFoldersPath } from "../../index.ts";
import { Caller } from "../../../identities/server.ts";
import type { IdentityName } from "../../../identities/index.ts";
import type { Refusal } from "../../../http/index.ts";
import type { Route } from "../../../http/server.ts";
import { Storage } from "../../../storage/server.ts";
import type { StorageUnavailable } from "../../../storage/server.ts";

const UNPROCESSABLE = 422;
const CONFLICT = 409;
const FORBIDDEN = 403;
const NEVER_SET = 0;

type Answer = Effect.Effect<ChannelLayoutResponse, StorageUnavailable>;

interface LayoutChange {
  readonly layout: ChannelLayout;
  readonly version: number;
}

interface LayoutCalls {
  readonly layoutFor: (identity: IdentityName) => Answer;
  readonly setLayout: (
    caller: Caller["Service"],
    change: LayoutChange,
  ) => Effect.Effect<ChannelLayoutResponse, Refusal | StorageUnavailable>;
  readonly setClosed: (identity: IdentityName, closed: readonly FolderId[]) => Answer;
}

const twice: Refusal = {
  code: "channel_layout_invalid",
  message: "A channel layout names each folder ID and each channel once.",
  status: UNPROCESSABLE,
};

const stale: Refusal = {
  code: "channel_layout_stale",
  message: "The channel layout changed since it was read: read it again and make the change on it.",
  status: CONFLICT,
};

const forPeople: Refusal = {
  code: "human_only",
  message: "Only a person changes a channel layout someone already set; an agent may only set the first one.",
  status: FORBIDDEN,
};

function namedOnce(names: readonly string[]): boolean {
  return new Set(names).size === names.length;
}

function folderIds(layout: ChannelLayout): readonly FolderId[] {
  return Arr.map(layout.folders, (folder) => folder.id);
}

function isValid(layout: ChannelLayout): boolean {
  const inFolders = Arr.flatMap(layout.folders, (folder) => folder.channels);
  return namedOnce(folderIds(layout)) && namedOnce([...layout.loose, ...inFolders]);
}

function shown(stored: ChannelLayoutResponse, existing: ReadonlySet<ChannelName>): ChannelLayoutResponse {
  const { layout } = stored;
  function kept(names: readonly ChannelName[]): readonly ChannelName[] {
    return Arr.filter(names, (name) => existing.has(name));
  }
  const ids = new Set(folderIds(layout));
  return {
    closed: Arr.filter(stored.closed, (id) => ids.has(id)),
    layout: {
      folders: Arr.map(layout.folders, (folder) => ({ ...folder, channels: kept(folder.channels) })),
      loose: kept(layout.loose),
    },
    version: stored.version,
  };
}

function layoutCallsOn(storage: Storage["Service"]): LayoutCalls {
  function layoutFor(identity: IdentityName): Answer {
    return Effect.gen(function* readLayout() {
      const stored = yield* storage.getChannelLayout(identity);
      const channels = yield* storage.listChannels();
      return shown(stored, new Set(Arr.map(channels, (channel) => channel.name)));
    });
  }
  return {
    layoutFor,
    setClosed: (identity, closed) =>
      Effect.andThen(storage.setClosedFolders(identity, Arr.dedupe(closed)), layoutFor(identity)),
    setLayout: (caller, change) => {
      if (!isValid(change.layout)) {
        return Effect.fail(twice);
      }
      if (caller.kind === "agent" && change.version !== NEVER_SET) {
        return Effect.fail(forPeople);
      }
      return Effect.gen(function* setLayout() {
        const outcome = yield* storage.setChannelLayout(change);
        if (outcome === "stale") {
          return yield* Effect.fail(stale);
        }
        return yield* layoutFor(caller.name);
      });
    },
  };
}

const layoutCallsOf: Effect.Effect<LayoutCalls, never, Storage> = Effect.map(Storage, layoutCallsOn);

function layoutRoutes<Service>(calls: Effect.Effect<LayoutCalls, never, Service>): readonly Route<Caller | Service>[] {
  return [
    {
      handle: () =>
        Effect.gen(function* channelLayoutRoute() {
          const caller = yield* Caller;
          const answer = yield* (yield* calls).layoutFor(caller.name);
          return yield* HttpServerResponse.schemaJson(ChannelLayoutResponseSchema)(answer);
        }),
      method: "GET",
      path: channelLayoutPath,
    },
    {
      handle: () =>
        Effect.gen(function* setChannelLayoutRoute() {
          const caller = yield* Caller;
          const { folders, loose, version } = yield* HttpServerRequest.schemaBodyJson(ChannelLayoutChangeSchema, {
            errors: "all",
          });
          const answer = yield* (yield* calls).setLayout(caller, { layout: { folders, loose }, version });
          return yield* HttpServerResponse.schemaJson(ChannelLayoutResponseSchema)(answer);
        }),
      method: "PUT",
      path: channelLayoutPath,
    },
    {
      handle: () =>
        Effect.gen(function* setClosedFoldersRoute() {
          const caller = yield* Caller;
          const asked = yield* HttpServerRequest.schemaBodyJson(ClosedFoldersRequestSchema, { errors: "all" });
          const answer = yield* (yield* calls).setClosed(caller.name, asked.closed);
          return yield* HttpServerResponse.schemaJson(ChannelLayoutResponseSchema)(answer);
        }),
      method: "PUT",
      path: closedFoldersPath,
    },
  ];
}

export { type LayoutCalls, layoutCallsOf, layoutRoutes };
