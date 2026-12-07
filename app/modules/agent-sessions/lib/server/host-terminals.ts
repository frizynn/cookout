import { Context, Deferred, Duration, Effect, Latch, Layer, Option, Predicate } from "effect";
import type { HostSessionAskId } from "../../host-session-asks.ts";
import type { IdentityName } from "../../../identities/index.ts";
import { Secrets } from "../../../secrets/server.ts";
import type { Socket } from "effect/socket";
import { hostTerminalOpenSeconds } from "../../host-terminals.ts";
import { isHostSessionAskId } from "../../host-session-asks.ts";

interface Size {
  readonly cols: number;
  readonly rows: number;
}

interface Attach extends Size {
  readonly stream: HostSessionAskId;
}

interface Pending {
  readonly reporter: IdentityName;
  readonly claimed: Deferred.Deferred<Socket.Socket>;
  readonly ended: Latch.Latch;
}

interface Claiming {
  readonly stream: string;
  readonly reporter: IdentityName;
}

interface Handing {
  readonly claiming: Claiming;
  readonly socket: Socket.Socket;
}

interface Viewing {
  readonly viewer: Socket.Socket;
  readonly size: Size;
  readonly reporter: IdentityName;
  readonly tell: (attach: Attach) => Effect.Effect<void>;
}

interface Joining {
  readonly claimed: Effect.Effect<Option.Option<Socket.Socket>>;
  readonly reader: Socket.Reader;
  readonly writer: Socket.Writer;
}

interface Opening extends Omit<Joining, "claimed"> {
  readonly reporter: IdentityName;
  readonly tell: (attach: Attach) => Effect.Effect<void>;
  readonly size: Size;
}

interface HostTerminalsService {
  readonly view: (viewing: Viewing) => Effect.Effect<void>;
  readonly claimable: (claiming: Claiming) => Effect.Effect<boolean>;
  readonly claim: (handing: Handing) => Effect.Effect<void>;
}

class HostTerminals extends Context.Service<HostTerminals, HostTerminalsService>()(
  "@ai-hero/cookout/agent-sessions/lib/server/host-terminals/HostTerminals",
) {}

const OPEN_WAIT = Duration.seconds(hostTerminalOpenSeconds);
const HOST_UNREACHABLE = '{"type":"closed","reason":"host_unreachable"}';

function streamIdOf(text: string): Effect.Effect<HostSessionAskId> {
  if (isHostSessionAskId(text)) {
    return Effect.succeed(text);
  }
  return Effect.die("a random UUID is not a stream ID");
}

function pump(from: Socket.Reader, to: Socket.Writer): Effect.Effect<void> {
  return Effect.ignore(Effect.forever(Effect.flatMap(from.pull, to.writeAll)));
}

function joined({ claimed, reader, writer }: Joining): Effect.Effect<void> {
  return Effect.gen(function* joinSockets() {
    const host = yield* claimed;
    if (Option.isNone(host)) {
      return yield* Effect.ignore(writer.write(HOST_UNREACHABLE));
    }
    return yield* Effect.scoped(
      Effect.gen(function* pumpBothWays() {
        const hostReader = yield* host.value.reader;
        const hostWriter = yield* host.value.writer;
        yield* Effect.raceFirst(pump(reader, hostWriter), pump(hostReader, writer));
      }),
    ).pipe(Effect.ignore);
  });
}

const hostTerminalsLayer: Layer.Layer<HostTerminals, never, Secrets> = Layer.effect(
  HostTerminals,
  Effect.gen(function* openHostTerminals() {
    const secrets = yield* Secrets;
    const pending = new Map<string, Pending>();
    function waitingFor({ reporter, stream }: Claiming): Option.Option<Pending> {
      const held = pending.get(stream);
      if (Predicate.isUndefined(held) || held.reporter !== reporter) {
        return Option.none();
      }
      return Option.some(held);
    }
    function opened({ reader, reporter, size, tell, writer }: Opening): Effect.Effect<void> {
      return Effect.gen(function* openStream() {
        const stream = yield* Effect.flatMap(secrets.newInboxMessageId, streamIdOf);
        const claimed = yield* Deferred.make<Socket.Socket>();
        const ended = yield* Latch.make();
        pending.set(stream, { claimed, ended, reporter });
        const end = Effect.andThen(
          Effect.sync(() => pending.delete(stream)),
          ended.open,
        );
        yield* tell({ ...size, stream });
        const join = joined({ claimed: Effect.timeoutOption(Deferred.await(claimed), OPEN_WAIT), reader, writer });
        yield* Effect.ensuring(join, end);
      });
    }
    function view(viewing: Viewing): Effect.Effect<void> {
      return Effect.scoped(
        Effect.gen(function* viewTerminal() {
          const reader = yield* viewing.viewer.reader;
          const writer = yield* viewing.viewer.writer;
          yield* opened({ reader, reporter: viewing.reporter, size: viewing.size, tell: viewing.tell, writer });
        }),
      ).pipe(Effect.ignore);
    }
    function claimable(claiming: Claiming): Effect.Effect<boolean> {
      return Effect.sync(() => {
        const held = waitingFor(claiming);
        return Option.isSome(held) && !Deferred.isDoneUnsafe(held.value.claimed);
      });
    }
    function claim({ claiming, socket }: Handing): Effect.Effect<void> {
      const held = waitingFor(claiming);
      if (Option.isNone(held)) {
        return Effect.void;
      }
      return Effect.andThen(Deferred.succeed(held.value.claimed, socket), held.value.ended.await);
    }
    return { claim, claimable, view };
  }),
);

export { HostTerminals, hostTerminalsLayer };
