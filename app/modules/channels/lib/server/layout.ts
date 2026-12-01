import { Array as Arr, Effect } from "effect";
import type { ChannelLayout, ChannelLayoutResponse, ChannelName, FolderId } from "../../index.ts";
import { ChannelLayoutResponseSchema, ChannelLayoutSchema, ClosedFoldersRequestSchema } from "./layout-wire.ts";
import { HttpServerRequest, HttpServerResponse } from "effect/http";
import { channelLayoutPath, closedFoldersPath } from "../../index.ts";
import { Caller } from "../../../identities/server.ts";
import type { IdentityName } from "../../../identities/index.ts";
import type { Refusal } from "../../../http/index.ts";
import type { Route } from "../../../http/server.ts";
import { Storage } from "../../../storage/server.ts";
import type { StorageUnavailable } from "../../../storage/server.ts";

const UNPROCESSABLE = 422;

type Answer = Effect.Effect<ChannelLayoutResponse, StorageUnavailable>;

interface LayoutCalls {
  readonly layoutFor: (identity: IdentityName) => Answer;
  readonly setLayout: (
    identity: IdentityName,
    layout: ChannelLayout,
  ) => Effect.Effect<ChannelLayoutResponse, Refusal | StorageUnavailable>;
  readonly setClosed: (identity: IdentityName, closed: readonly FolderId[]) => Answer;
}

const twice: Refusal = {
  code: "channel_layout_invalid",
  message: "A channel layout names each folder ID and each channel once.",
  status: UNPROCESSABLE,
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
    setLayout: (identity, layout) => {
      if (!isValid(layout)) {
        return Effect.fail(twice);
      }
      return Effect.andThen(storage.setChannelLayout(layout), layoutFor(identity));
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
          const asked = yield* HttpServerRequest.schemaBodyJson(ChannelLayoutSchema, { errors: "all" });
          const answer = yield* (yield* calls).setLayout(caller.name, asked);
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
