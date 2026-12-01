import type { ChannelLayout, ChannelName, FolderId } from "../../../channels/index.ts";
import { Effect, Option, Schema } from "effect";
import { emptyChannelLayout, isChannelName, isFolderId } from "../../../channels/index.ts";
import type { IdentityName } from "../../../identities/index.ts";
import type { MemoryState } from "./memory-state.ts";
import type { SqlDatabase } from "./adapters/sql-database.ts";
import type { StorageUnavailable } from "./errors.ts";

type Fails<Value> = Effect.Effect<Value, StorageUnavailable>;

interface StoredChannelLayout {
  readonly layout: ChannelLayout;
  readonly closed: readonly FolderId[];
  readonly version: number;
}

interface LayoutChange {
  readonly layout: ChannelLayout;
  readonly version: number;
}

interface ChannelLayoutSection {
  readonly getChannelLayout: (identity: IdentityName) => Fails<StoredChannelLayout>;
  readonly setChannelLayout: (change: LayoutChange) => Fails<"stale" | "set">;
  readonly setClosedFolders: (identity: IdentityName, closed: readonly FolderId[]) => Fails<void>;
}

const CHANNEL_LAYOUT_MIGRATION = `CREATE TABLE channel_layout (
     only_row INTEGER PRIMARY KEY CHECK (only_row = 1),
     layout TEXT NOT NULL,
     version INTEGER NOT NULL
   ) STRICT;
   CREATE TABLE closed_folders (
     identity_name TEXT PRIMARY KEY,
     folder_ids TEXT NOT NULL
   ) STRICT;`;

const POSTGRES_CHANNEL_LAYOUT_MIGRATION: readonly string[] = [
  `CREATE TABLE channel_layout (
     only_row integer PRIMARY KEY CHECK (only_row = 1),
     layout text COLLATE "C" NOT NULL,
     version integer NOT NULL
   )`,
  `CREATE TABLE closed_folders (
     identity_name text COLLATE "C" PRIMARY KEY,
     folder_ids text COLLATE "C" NOT NULL
   )`,
];

const StoredName = Schema.String.pipe(Schema.refine((name: string): name is ChannelName => isChannelName(name)));
const StoredId = Schema.String.pipe(Schema.refine(isFolderId));
const StoredNames = Schema.Array(StoredName);
const StoredFolder = Schema.Struct({ channels: StoredNames, id: StoredId, name: Schema.String });
const StoredLayout = Schema.fromJsonString(Schema.Struct({ folders: Schema.Array(StoredFolder), loose: StoredNames }));
const StoredClosed = Schema.fromJsonString(Schema.Array(StoredId));
const isLayoutRow = Schema.is(Schema.Struct({ layout: Schema.String, version: Schema.Int }));
const isClosedRow = Schema.is(Schema.Struct({ folder_ids: Schema.String }));

const decodeLayout = Schema.decodeUnknownOption(StoredLayout);
const decodeClosed = Schema.decodeUnknownOption(StoredClosed);
const encodeLayout = Schema.encodeEffect(StoredLayout);
const encodeClosed = Schema.encodeEffect(StoredClosed);

const NO_FOLDERS: readonly FolderId[] = [];
const NEVER_SET = 0;
const NEXT = 1;

function layoutIn(row: unknown): LayoutChange {
  const stored = Option.flatMap(Option.liftPredicate(row, isLayoutRow), (found) =>
    Option.map(decodeLayout(found.layout), (layout) => ({ layout, version: found.version })),
  );
  return Option.getOrElse(stored, () => ({ layout: emptyChannelLayout, version: NEVER_SET }));
}

function closedIn(row: unknown): readonly FolderId[] {
  const stored = Option.flatMap(Option.liftPredicate(row, isClosedRow), (found) => decodeClosed(found.folder_ids));
  return Option.getOrElse(stored, () => NO_FOLDERS);
}

function memoryLayout(state: MemoryState): ChannelLayoutSection {
  let held: LayoutChange = { layout: emptyChannelLayout, version: NEVER_SET };
  const closed = new Map<IdentityName, readonly FolderId[]>();
  function open<Value>(work: () => Value): Fails<Value> {
    return Effect.andThen(state.ensureOpen, Effect.sync(work));
  }
  function set({ layout, version }: LayoutChange): "stale" | "set" {
    if (version !== held.version) {
      return "stale";
    }
    held = { layout, version: version + NEXT };
    return "set";
  }
  return {
    getChannelLayout: (identity) => open(() => ({ closed: closed.get(identity) ?? NO_FOLDERS, ...held })),
    setChannelLayout: (change) => open(() => set(change)),
    setClosedFolders: (identity, folders) =>
      open(() => {
        closed.set(identity, folders);
      }),
  };
}

function readLayout(db: SqlDatabase, identity: IdentityName): Fails<StoredChannelLayout> {
  const closed = Effect.map(
    db.get("SELECT folder_ids FROM closed_folders WHERE identity_name = ?", identity),
    closedIn,
  );
  const layout = Effect.map(db.get("SELECT layout, version FROM channel_layout"), layoutIn);
  return Effect.map(Effect.all({ closed, layout }, { concurrency: 1 }), (read) => ({
    ...read.layout,
    closed: read.closed,
  }));
}

function sqlLayout(db: SqlDatabase): ChannelLayoutSection {
  function setLayout(stored: string, version: number): Fails<"stale" | "set"> {
    const insert = db.run(
      "INSERT INTO channel_layout (only_row, layout, version) VALUES (1, ?, ?)",
      stored,
      version + NEXT,
    );
    const replaced = Effect.as(Effect.andThen(db.run("DELETE FROM channel_layout"), insert), "set" as const);
    return db.transaction(
      Effect.flatMap(db.get("SELECT layout, version FROM channel_layout"), (row) => {
        if (layoutIn(row).version !== version) {
          return Effect.succeed("stale" as const);
        }
        return replaced;
      }),
    );
  }
  function setClosed(identity: IdentityName, stored: string): Fails<void> {
    const insert = db.run("INSERT INTO closed_folders (identity_name, folder_ids) VALUES (?, ?)", identity, stored);
    return db.transaction(
      Effect.andThen(db.run("DELETE FROM closed_folders WHERE identity_name = ?", identity), insert),
    );
  }
  return {
    getChannelLayout: (identity) => readLayout(db, identity),
    setChannelLayout: ({ layout, version }) =>
      Effect.flatMap(Effect.orDie(encodeLayout(layout)), (stored) => setLayout(stored, version)),
    setClosedFolders: (identity, folders) =>
      Effect.flatMap(Effect.orDie(encodeClosed(folders)), (stored) => setClosed(identity, stored)),
  };
}

export {
  CHANNEL_LAYOUT_MIGRATION,
  type ChannelLayoutSection,
  memoryLayout,
  POSTGRES_CHANNEL_LAYOUT_MIGRATION,
  sqlLayout,
};
