import { Array as Arr, Effect, Layer, Stream } from "effect";
import { HostSessionAsks, HostSessions } from "../../../agent-sessions/server.ts";
import type { ListedHostSession } from "../../../presence/index.ts";
import type { Message } from "../../../messages/index.ts";
import { Messages } from "../../../messages/server.ts";

interface Waking {
  readonly asks: HostSessionAsks["Service"];
  readonly message: Message;
  readonly session: ListedHostSession;
}

function wake({ asks, message, session }: Waking): Effect.Effect<void> {
  return asks.tell({
    ask: {
      ask: { channel: message.channel, kind: "wake", message: String(message.id), text: message.text },
      from: message.author.name,
      fromName: message.author.name,
      session: session.id,
    },
    host: session.host,
    reporter: session.reportedBy,
  });
}

function mentioned(message: Message, sessions: readonly ListedHostSession[]): readonly ListedHostSession[] {
  return Arr.filter(
    sessions,
    (session) =>
      typeof session.agent === "string" &&
      session.agent !== message.author.name &&
      message.mentions.includes(session.agent),
  );
}

const hostSessionWakesLayer = Layer.effectDiscard(
  Effect.gen(function* startHostSessionWakes() {
    const messages = yield* Messages;
    const hostSessions = yield* HostSessions;
    const asks = yield* HostSessionAsks;
    const posted = yield* messages.posted;
    yield* Effect.forkScoped(
      Stream.runForEach(Stream.fromSubscription(posted), (message) =>
        Effect.flatMap(hostSessions.linked, (sessions) =>
          Effect.forEach(mentioned(message, sessions), (session) => wake({ asks, message, session }), {
            concurrency: 1,
            discard: true,
          }),
        ),
      ),
    );
  }),
);

export { hostSessionWakesLayer };
