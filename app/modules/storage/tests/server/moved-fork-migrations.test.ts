import { Effect, FileSystem, Path, String as Str } from "effect";
import {
  channelName,
  freshDatabasePath,
  identityFixture,
  openStore,
  testSecretsCipher,
} from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import { NodeServices } from "@effect/platform-node";
import { sqliteStorage } from "../../server.ts";
import { tokenHash } from "../../../identities/index.ts";

const BEFORE_FORK_MOVE = new URL("fixtures/before-fork-move.db", import.meta.url);
const HASH_LENGTH = 64;
const night = identityFixture("night", { kind: "human" });

const copiedDatabase = Effect.gen(function* copyFixture() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const fixture = yield* path.fromFileUrl(BEFORE_FORK_MOVE);
  const copy = yield* freshDatabasePath;
  yield* fs.copyFile(fixture, copy);
  return copy;
}).pipe(Effect.orDie);

it.effect("a database the fork left with its migrations at 45 and 46 keeps its routing and takes upstream's", () =>
  Effect.gen(function* upgradeForkLayout() {
    const path = yield* copiedDatabase;
    const { storage } = yield* openStore(sqliteStorage({ cipher: testSecretsCipher, path }));
    const ops = yield* storage.findChannel(channelName("ops"));
    yield* storage.createIdentity(night, tokenHash(Str.repeat(HASH_LENGTH)("a")));
    const found = yield* storage.findIdentityByName(night.name);

    expect(ops).toMatchObject({ description: "Ops", name: "ops", owner: "night" });
    expect(found).toStrictEqual(night);
  }).pipe(Effect.provide(NodeServices.layer)),
);
