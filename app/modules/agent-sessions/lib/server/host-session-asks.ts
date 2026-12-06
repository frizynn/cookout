import type { CollectedHostSessionAsk, HostSessionAnswer, HostSessionAskId } from "../../host-session-asks.ts";
import { Context, Deferred, Duration, Effect, Layer, Option, Predicate, Queue, Ref } from "effect";
import { hostSessionAskSeconds, hostSessionCollectSeconds, isHostSessionAskId } from "../../host-session-asks.ts";
import type { IdentityName } from "../../../identities/index.ts";

interface Reporting {
  readonly host: string;
  readonly reporter: IdentityName;
}

interface Asking extends Reporting {
  readonly ask: Omit<CollectedHostSessionAsk, "id">;
}

interface Answering {
  readonly id: HostSessionAskId;
  readonly reporter: IdentityName;
  readonly answer: HostSessionAnswer;
}

interface Waiting {
  readonly reporter: IdentityName;
  readonly answered: Deferred.Deferred<HostSessionAnswer>;
}

interface HostSessionAsksService {
  readonly ask: (asking: Asking) => Effect.Effect<Option.Option<HostSessionAnswer>>;
  readonly tell: (asking: Asking) => Effect.Effect<void>;
  readonly collect: (reporting: Reporting) => Effect.Effect<readonly CollectedHostSessionAsk[]>;
  readonly answer: (answering: Answering) => Effect.Effect<boolean>;
}

class HostSessionAsks extends Context.Service<HostSessionAsks, HostSessionAsksService>()(
  "@ai-hero/cookout/agent-sessions/lib/server/host-session-asks/HostSessionAsks",
) {}

const SEPARATOR = "\n";
const FIRST = 1;
const ASK_WAIT = Duration.seconds(hostSessionAskSeconds);
const COLLECT_WAIT = Duration.seconds(hostSessionCollectSeconds);

function askIdOf(count: number): HostSessionAskId {
  const text = String(count);
  if (isHostSessionAskId(text)) {
    return text;
  }
  return askIdOf(FIRST);
}

function keyOf({ host, reporter }: Reporting): string {
  return `${reporter}${SEPARATOR}${host}`;
}

interface Finding {
  readonly queues: Map<string, Queue.Queue<CollectedHostSessionAsk>>;
  readonly reporting: Reporting;
}

function queueIn({ queues, reporting }: Finding): Effect.Effect<Queue.Queue<CollectedHostSessionAsk>> {
  return Effect.gen(function* findQueue() {
    const key = keyOf(reporting);
    const held = queues.get(key);
    if (Predicate.isNotUndefined(held)) {
      return held;
    }
    const made = yield* Queue.unbounded<CollectedHostSessionAsk>();
    queues.set(key, made);
    return made;
  });
}

const hostSessionAsksLayer: Layer.Layer<HostSessionAsks> = Layer.effect(
  HostSessionAsks,
  Effect.gen(function* openHostSessionAsks() {
    const queues = new Map<string, Queue.Queue<CollectedHostSessionAsk>>();
    const waiting = new Map<HostSessionAskId, Waiting>();
    const counter = yield* Ref.make(FIRST);
    function queueOf(reporting: Reporting): Effect.Effect<Queue.Queue<CollectedHostSessionAsk>> {
      return queueIn({ queues, reporting });
    }
    function hold(asking: Asking): Effect.Effect<HostSessionAskId> {
      return Effect.gen(function* holdAsk() {
        const count = yield* Ref.getAndUpdate(counter, (held) => held + FIRST);
        const id = askIdOf(count);
        const queue = yield* queueOf(asking);
        yield* Queue.offer(queue, { ...asking.ask, id });
        return id;
      });
    }
    function ask(asking: Asking): Effect.Effect<Option.Option<HostSessionAnswer>> {
      return Effect.gen(function* askHost() {
        const answered = yield* Deferred.make<HostSessionAnswer>();
        const id = yield* hold(asking);
        waiting.set(id, { answered, reporter: asking.reporter });
        const given = yield* Effect.timeoutOption(Deferred.await(answered), ASK_WAIT);
        waiting.delete(id);
        return given;
      });
    }
    function collect(reporting: Reporting): Effect.Effect<readonly CollectedHostSessionAsk[]> {
      return Effect.gen(function* collectAsks() {
        const queue = yield* queueOf(reporting);
        const taken = yield* Effect.timeoutOption(Queue.takeAll(queue), COLLECT_WAIT);
        return Option.getOrElse(taken, () => []);
      });
    }
    function answerAsk({ answer: given, id, reporter }: Answering): Effect.Effect<boolean> {
      const held = waiting.get(id);
      if (Predicate.isUndefined(held) || held.reporter !== reporter) {
        return Effect.succeed(false);
      }
      return Deferred.succeed(held.answered, given);
    }
    return { answer: answerAsk, ask, collect, tell: (asking: Asking) => Effect.asVoid(hold(asking)) };
  }),
);

export { HostSessionAsks, hostSessionAsksLayer };
