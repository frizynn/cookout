import { Effect, Option } from "effect";
import { channelName, identityName, openStore, storageLayers } from "../../../testing/server.ts";
import { emptyChannelLayout, isFolderId } from "../../../channels/index.ts";
import { expect, it } from "@effect/vitest";
import type { FolderId } from "../../../channels/index.ts";

function folderId(value: string): FolderId {
  return Option.getOrThrow(Option.liftPredicate(value, isFolderId));
}

const LAYOUT = {
  folders: [
    { channels: [channelName("ops"), channelName("sales")], id: folderId("work"), name: "Work" },
    { channels: [], id: folderId("later"), name: "Later" },
  ],
  loose: [channelName("general")],
};

it.effect.each(storageLayers)(
  "storage contract ($adapter): the channel layout is empty until set, and a new layout replaces the old",
  ({ layer }) =>
    Effect.gen(function* layout() {
      const { storage } = yield* openStore(layer);
      const before = yield* storage.getChannelLayout(identityName("ann"));
      yield* storage.setChannelLayout({ folders: [], loose: [channelName("old")] });
      yield* storage.setChannelLayout(LAYOUT);
      const after = yield* storage.getChannelLayout(identityName("bob"));

      expect(before).toStrictEqual({ closed: [], layout: emptyChannelLayout });
      expect(after).toStrictEqual({ closed: [], layout: LAYOUT });
    }),
);

it.effect.each(storageLayers)(
  "storage contract ($adapter): each identity's closed folders are its own and replaced whole",
  ({ layer }) =>
    Effect.gen(function* closed() {
      const { storage } = yield* openStore(layer);
      yield* storage.setChannelLayout(LAYOUT);
      yield* storage.setClosedFolders(identityName("ann"), [folderId("work"), folderId("later")]);
      yield* storage.setClosedFolders(identityName("ann"), [folderId("later")]);
      yield* storage.setClosedFolders(identityName("bob"), [folderId("work")]);
      const ann = yield* storage.getChannelLayout(identityName("ann"));
      const bob = yield* storage.getChannelLayout(identityName("bob"));
      const cid = yield* storage.getChannelLayout(identityName("cid"));

      expect([ann.closed, bob.closed, cid.closed]).toStrictEqual([["later"], ["work"], []]);
      expect(ann.layout).toStrictEqual(LAYOUT);
    }),
);
