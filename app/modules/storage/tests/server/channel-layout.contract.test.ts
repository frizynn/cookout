import { Effect, Option } from "effect";
import { channelName, identityName, openStore, storageLayers } from "../../../testing/server.ts";
import { emptyChannelLayout, isFolderId } from "../../../channels/index.ts";
import { expect, it } from "@effect/vitest";
import type { FolderId } from "../../../channels/index.ts";

function folderId(value: string): FolderId {
  return Option.getOrThrow(Option.liftPredicate(value, isFolderId));
}

const ONE_CHANGE = 1;

const LAYOUT = {
  folders: [
    { channels: [channelName("ops"), channelName("sales")], id: folderId("work"), name: "Work" },
    { channels: [], id: folderId("later"), name: "Later" },
  ],
  loose: [channelName("general")],
};

it.effect.each(storageLayers)(
  "storage contract ($adapter): the channel layout is empty at version 0, and each change made from the stored version replaces it and counts one more",
  ({ layer }) =>
    Effect.gen(function* layout() {
      const { storage } = yield* openStore(layer);
      const before = yield* storage.getChannelLayout(identityName("ann"));
      const first = yield* storage.setChannelLayout({
        layout: { folders: [], loose: [channelName("old")] },
        version: 0,
      });
      const second = yield* storage.setChannelLayout({ layout: LAYOUT, version: 1 });
      const after = yield* storage.getChannelLayout(identityName("bob"));

      expect(before).toStrictEqual({ closed: [], layout: emptyChannelLayout, version: 0 });
      expect([first, second]).toStrictEqual(["set", "set"]);
      expect(after).toStrictEqual({ closed: [], layout: LAYOUT, version: 2 });
    }),
);

it.effect.each(storageLayers)(
  "storage contract ($adapter): each identity's closed folders are its own and replaced whole",
  ({ layer }) =>
    Effect.gen(function* closed() {
      const { storage } = yield* openStore(layer);
      yield* storage.setChannelLayout({ layout: LAYOUT, version: 0 });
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

it.effect.each(storageLayers)(
  "storage contract ($adapter): a change made from an older version is refused as stale and changes nothing",
  ({ layer }) =>
    Effect.gen(function* stale() {
      const { storage } = yield* openStore(layer);
      yield* storage.setChannelLayout({ layout: LAYOUT, version: 0 });
      const old = yield* storage.setChannelLayout({ layout: emptyChannelLayout, version: 0 });
      const kept = yield* storage.getChannelLayout(identityName("ann"));

      expect(old).toBe("stale");
      expect([kept.layout, kept.version]).toStrictEqual([LAYOUT, ONE_CHANGE]);
    }),
);
