import { Array as Arr, Effect, Predicate } from "effect";
import { ROUTING_MIGRATION, WAKE_MIGRATION } from "./feature-migrations.ts";
import type { SqliteDatabase } from "./adapters/sqlite.ts";
import type { StorageUnavailable } from "./errors.ts";
import { migrations } from "./migrations.ts";

const FORK_SPOT = 44;
const FORK_END = 46;
const NEXT = 1;
const HAS_WAKE = "SELECT 1 AS found FROM pragma_table_info('channels') WHERE name = 'fallback_wake'";

interface Stored {
  readonly db: SqliteDatabase;
  readonly current: number;
}

function movedForkMigrations({ current, db }: Stored): Effect.Effect<number, StorageUnavailable> {
  if (current !== FORK_END) {
    return Effect.succeed(current);
  }
  return Effect.flatMap(db.get(HAS_WAKE), (found) => {
    if (!Predicate.isObject(found)) {
      return Effect.succeed(current);
    }
    const version = migrations.indexOf(WAKE_MIGRATION) + NEXT;
    const upstreams = migrations.slice(FORK_SPOT, migrations.indexOf(ROUTING_MIGRATION));
    const between = Arr.join(upstreams, "\n");
    const step = db.exec(`${between}\nPRAGMA user_version = ${String(version)};`);
    return Effect.as(db.transaction(step), version);
  });
}

export { movedForkMigrations };
