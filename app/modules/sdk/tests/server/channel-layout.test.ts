import { Effect, Option } from "effect";
import { TestCookout, answer, refusal, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import type { FolderId } from "../../../channels/index.ts";
import { isFolderId } from "../../../channels/index.ts";

const HUMAN = { kind: "human" } as const;
const UNPROCESSABLE = 422;
const CONFLICT = 409;
const ONE_CHANGE = 1;
const FORBIDDEN = 403;
const BAD_REQUEST = 400;

function folderId(value: string): FolderId {
  return Option.getOrThrow(Option.liftPredicate(value, isFolderId));
}

const WORK = { channels: ["ops", "sales"], id: folderId("work"), name: "Work" } as const;
const LATER = { channels: [], id: folderId("later"), name: "Later" } as const;

const board = Effect.gen(function* boardWithChannels() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", HUMAN);
  const bob = yield* cookout.createIdentity("bob", HUMAN);
  const agent = yield* cookout.createIdentity("helper", { owner: "ada" });
  for (const name of ["general", "ops", "sales"]) {
    yield* answer(() => cookout.client.createChannel({ name }));
  }
  return { ada, agent, bob, cookout };
});

it.effect("the channel layout is the board's: one identity's folders are everyone's, its closed folders its own", () =>
  Effect.gen(function* shared() {
    const on = yield* board;
    const before = yield* answer(() => on.ada.client.channelLayout());
    const set = yield* answer(() =>
      on.ada.client.setChannelLayout({ folders: [WORK, LATER], loose: ["general"], version: 0 }),
    );
    const closed = yield* answer(() => on.ada.client.setClosedFolders(["later", "later"]));
    const seen = yield* answer(() => on.bob.client.channelLayout());

    expect(before).toStrictEqual({ closed: [], layout: { folders: [], loose: [] }, version: 0 });
    expect(set.layout).toStrictEqual({ folders: [WORK, LATER], loose: ["general"] });
    expect(closed.closed).toStrictEqual(["later"]);
    expect(seen).toStrictEqual({ closed: [], layout: { folders: [WORK, LATER], loose: ["general"] }, version: 1 });
  }).pipe(Effect.provide(testCookout())),
);

it.effect("an agent can set the first channel layout, as the factory seeds it, and no later one", () =>
  Effect.gen(function* seeded() {
    const on = yield* board;
    yield* answer(() => on.agent.client.setChannelLayout({ folders: [WORK], loose: [], version: 0 }));
    const refused = yield* refusal(() => on.agent.client.setChannelLayout({ folders: [], loose: [], version: 1 }));
    const seen = yield* answer(() => on.ada.client.channelLayout());

    expect(refused).toMatchObject({ code: "human_only", status: FORBIDDEN });
    expect(seen.layout.folders).toStrictEqual([WORK]);
  }).pipe(Effect.provide(testCookout())),
);

it.effect("a deleted channel and the closed mark of a deleted folder drop out of the layout", () =>
  Effect.gen(function* dropped() {
    const on = yield* board;
    yield* answer(() => on.ada.client.setChannelLayout({ folders: [WORK, LATER], loose: ["general"], version: 0 }));
    yield* answer(() => on.ada.client.setClosedFolders(["work", "later"]));
    yield* answer(() => on.cookout.client.deleteChannel("ops"));
    const after = yield* answer(() =>
      on.ada.client.setChannelLayout({ folders: [WORK], loose: ["general"], version: 1 }),
    );

    expect(after).toStrictEqual({
      closed: ["work"],
      layout: { folders: [{ ...WORK, channels: ["sales"] }], loose: ["general"] },
      version: 2,
    });
  }).pipe(Effect.provide(testCookout())),
);

it.effect("a layout naming a channel or a folder twice, or a blank folder name, is refused", () =>
  Effect.gen(function* refused() {
    const on = yield* board;
    const channelTwice = yield* refusal(() =>
      on.ada.client.setChannelLayout({ folders: [WORK], loose: ["ops"], version: 0 }),
    );
    const folderTwice = yield* refusal(() =>
      on.ada.client.setChannelLayout({ folders: [LATER, { ...LATER, name: "Again" }], loose: [], version: 0 }),
    );
    const blank = yield* refusal(() =>
      on.ada.client.setChannelLayout({ folders: [{ ...LATER, name: "  " }], loose: [], version: 0 }),
    );
    const kept = yield* answer(() => on.ada.client.channelLayout());

    expect(channelTwice).toMatchObject({ code: "channel_layout_invalid", status: UNPROCESSABLE });
    expect(folderTwice).toMatchObject({ code: "channel_layout_invalid", status: UNPROCESSABLE });
    expect(blank).toMatchObject({ status: BAD_REQUEST });
    expect(kept.layout).toStrictEqual({ folders: [], loose: [] });
  }).pipe(Effect.provide(testCookout())),
);

it.effect("a layout made from an older read is refused as stale and the newer one stays", () =>
  Effect.gen(function* staleRead() {
    const on = yield* board;
    const read = yield* answer(() => on.bob.client.channelLayout());
    yield* answer(() => on.ada.client.setChannelLayout({ folders: [WORK], loose: [], version: read.version }));
    const stale = yield* refusal(() =>
      on.bob.client.setChannelLayout({ folders: [], loose: ["ops"], version: read.version }),
    );
    const kept = yield* answer(() => on.bob.client.channelLayout());

    expect(stale).toMatchObject({ code: "channel_layout_stale", status: CONFLICT });
    expect([kept.layout.folders, kept.version]).toStrictEqual([[WORK], read.version + ONE_CHANGE]);
  }).pipe(Effect.provide(testCookout())),
);
