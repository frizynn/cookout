import { Effect, Schema } from "effect";
import type { InboxReason } from "../../../inbox/index.ts";
import type { IsoTime } from "../../../time/index.ts";
import { IsoTimeSchema } from "../../../time/server.ts";
import type { StorageUnavailable } from "./errors.ts";
import { inboxReasons } from "../../../inbox/index.ts";
import { unreadable } from "./errors.ts";

type ReadAt = IsoTime | null;

interface Reason {
  readonly read: boolean;
  readonly readAt: ReadAt;
  readonly reason: InboxReason;
}

const READ = 1;
const UNREAD = 0;

const READ_AT = `CASE WHEN messages.reply_to IS NULL
    THEN (SELECT c.read_at FROM channel_read_positions AS c
      WHERE c.identity_name = ?1 AND c.channel = messages.channel)
    ELSE (SELECT t.read_at FROM thread_read_positions AS t
      WHERE t.identity_name = ?1 AND t.thread_id = messages.reply_to) END`;

const ReasonRow = Schema.Struct({
  read: Schema.Literals([UNREAD, READ]),
  read_at: Schema.optionalKey(Schema.NullOr(IsoTimeSchema)),
  reason: Schema.Literals(inboxReasons),
});

function reasonOf(row: unknown): Effect.Effect<Reason, StorageUnavailable> {
  return Effect.mapBoth(Schema.decodeUnknownEffect(ReasonRow)(row), {
    onFailure: unreadable,
    onSuccess: (decoded): Reason => {
      const read = decoded.read === READ;
      if (!read) {
        return { read, readAt: null, reason: decoded.reason };
      }
      return { read, readAt: decoded.read_at ?? null, reason: decoded.reason };
    },
  });
}

function stamped(readAt: ReadAt): { readonly readAt?: IsoTime } {
  if (readAt === null) {
    return {};
  }
  return { readAt };
}

export { READ_AT, type ReadAt, type Reason, reasonOf, stamped };
