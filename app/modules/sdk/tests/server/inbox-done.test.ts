import { Array as Arr, Clock, DateTime, Effect, Number as Num, Option } from "effect";
import type { CookoutClient, InboxAlert, Message, Nudge } from "../../index.ts";
import { TestCookout, answer, refusal, testCookout } from "../../../testing/server.ts";
import type { TestCookoutService, TestIdentity } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import { TestClock } from "effect/testing";

type Wait = `${number} days` | `${number} millis`;

const A_MOMENT = "1 millis";
const HUMAN = { kind: "human" } as const;
const SETTLE = "30 millis";
const ONE = 1;
const A_DAY_MS = 86_400_000;
const NEVER = "1970-01-01T00:00:00.000Z";

const settled: Effect.Effect<void> = TestClock.withLive(Effect.sleep(SETTLE));

function quietFor(wait: Wait): Effect.Effect<void> {
  return Effect.andThen(Effect.andThen(settled, TestClock.adjust(wait)), settled);
}

function post(who: TestIdentity, text: string): Effect.Effect<Message> {
  return Effect.map(
    Effect.andThen(
      TestClock.adjust(A_MOMENT),
      answer(() => who.client.createMessage({ channel: "grill", text })),
    ),
    ({ message }) => message,
  );
}

function unread(
  client: CookoutClient,
): Effect.Effect<{ readonly nudges: readonly Nudge[]; readonly alerts: readonly InboxAlert[] }> {
  return answer(() => client.inbox());
}

function nudgesOnceThere(client: CookoutClient, count: number): Effect.Effect<readonly Nudge[]> {
  return Effect.repeat(
    Effect.map(unread(client), ({ nudges }) => nudges),
    { until: (nudges) => nudges.length >= count },
  );
}

function cliLogin(cookout: TestCookoutService, who: TestIdentity): Effect.Effect<void> {
  return Effect.gen(function* approvedLogin() {
    const started = yield* answer(() => cookout.clientFor().startLogin({ host: "ada-laptop" }));
    yield* answer(() => who.client.approveLogin(started.userCode));
    yield* answer(() => cookout.clientFor().collectLogin(started.requestId));
  });
}

const board = Effect.gen(function* openBoard() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", HUMAN);
  const bob = yield* cookout.createIdentity("bob", HUMAN);
  yield* answer(() => ada.client.createChannel({ name: "grill" }));
  return { ada, bob, cookout };
});

interface Raised {
  readonly nudge: Nudge;
  readonly alert: InboxAlert;
}

function first<Value>(values: readonly Value[]): Value {
  return Option.getOrThrow(Arr.head(values));
}

function ids<Id extends number>(values: readonly { readonly id: Id }[]): readonly Id[] {
  return Arr.sort(
    Arr.map(values, ({ id }) => id),
    Num.Order,
  );
}

function raisedFor(cookout: TestCookoutService, ada: TestIdentity): Effect.Effect<Raised> {
  return Effect.gen(function* raiseBoth() {
    yield* post(ada, "who owns the release notes?");
    const nudges = yield* Effect.andThen(quietFor("3 days"), nudgesOnceThere(ada.client, ONE));
    yield* cliLogin(cookout, ada);
    const { alerts } = yield* unread(ada.client);
    return { alert: first(alerts), nudge: first(nudges) };
  });
}

function markedDone(client: CookoutClient, { alert, nudge }: Raised): Effect.Effect<void> {
  return Effect.andThen(
    answer(() => client.markNudgeRead(nudge.id)),
    answer(() => client.markOfflineAlertRead(alert.id)),
  );
}

function refusedUnread(client: CookoutClient, { alert, nudge }: Raised): Effect.Effect<readonly string[]> {
  return Effect.gen(function* refuseBoth() {
    const nudgeRefused = yield* refusal(() => client.markNudgeUnread(nudge.id));
    const alertRefused = yield* refusal(() => client.markOfflineAlertUnread(alert.id));
    return [nudgeRefused.code, alertRefused.code];
  });
}

function markedUnread(client: CookoutClient, { alert, nudge }: Raised): Effect.Effect<readonly boolean[]> {
  return Effect.gen(function* unreadBoth() {
    const back = yield* answer(() => client.markNudgeUnread(nudge.id));
    const backAlert = yield* answer(() => client.markOfflineAlertUnread(alert.id));
    return [back.nudge.read, backAlert.alert.read];
  });
}

it.effect(
  "a Nudge or a Login alert marked done comes back to the Inbox when marked unread, for its own recipient only",
  () =>
    Effect.gen(function* undo() {
      const { ada, bob, cookout } = yield* board;
      const raised = yield* Effect.tap(raisedFor(cookout, ada), (both) => markedDone(ada.client, both));
      const done = yield* unread(ada.client);
      const refused = yield* refusedUnread(bob.client, raised);
      const reads = yield* markedUnread(ada.client, raised);
      const open = yield* unread(ada.client);

      expect([done.nudges, done.alerts]).toStrictEqual([[], []]);
      expect(refused).toStrictEqual(["nudge_not_found", "offline_alert_not_found"]);
      expect(reads).toStrictEqual([false, false]);
      expect([ids(open.nudges), ids(open.alerts)]).toStrictEqual([[raised.nudge.id], [raised.alert.id]]);
    }).pipe(Effect.provide(testCookout())),
);

it.effect("a Login alert marked done is cleared 30 days on, and one still open stays", () =>
  Effect.gen(function* cleared() {
    const { ada, cookout } = yield* board;
    yield* Effect.andThen(cliLogin(cookout, ada), cliLogin(cookout, ada));
    const { alerts } = yield* unread(ada.client);
    const done = first(alerts);
    yield* answer(() => ada.client.markOfflineAlertRead(done.id));
    const before = yield* Effect.andThen(
      quietFor("29 days"),
      answer(() => ada.client.inboxHistory()),
    );
    const after = yield* Effect.andThen(
      quietFor("2 days"),
      answer(() => ada.client.inboxHistory()),
    );

    expect(ids(before.alerts)).toStrictEqual(ids(alerts));
    expect(ids(after.alerts)).toStrictEqual(ids(Arr.filter(alerts, ({ id }) => id !== done.id)));
  }).pipe(Effect.provide(testCookout())),
);

interface Resolved {
  readonly message: Message;
  readonly nudge: Nudge;
}

function oldMessageAndNudge({
  ada,
  bob,
}: {
  readonly ada: TestIdentity;
  readonly bob: TestIdentity;
}): Effect.Effect<Resolved> {
  return Effect.gen(function* raiseOld() {
    yield* answer(() => bob.client.createChannel({ name: "plans" }));
    const { message } = yield* answer(() => bob.client.createMessage({ channel: "plans", text: "@ada ping" }));
    yield* quietFor("37 days");
    yield* post(ada, "who owns the roadmap?");
    const nudges = yield* Effect.andThen(quietFor("3 days"), nudgesOnceThere(ada.client, ONE));
    return { message, nudge: first(nudges) };
  });
}

function millis(iso: string | undefined): number {
  return DateTime.toEpochMillis(DateTime.makeUnsafe(iso ?? NEVER));
}

it.effect("an old message marked done today is dated today in the history, and a Nudge by when it was read", () =>
  Effect.gen(function* resolvedToday() {
    const { ada, bob } = yield* board;
    const { message, nudge } = yield* oldMessageAndNudge({ ada, bob });
    yield* Effect.andThen(
      answer(() => ada.client.ack(message.id)),
      answer(() => ada.client.markNudgeRead(nudge.id)),
    );
    const history = yield* answer(() => ada.client.inboxHistory());
    const item = first(Arr.filter(history.items, (each) => each.message.id === message.id));
    const today = (yield* Clock.currentTimeMillis) - A_DAY_MS;

    expect([item.read, millis(item.readAt) >= today, millis(message.createdAt) < today]).toStrictEqual([
      true,
      true,
      true,
    ]);
    expect([first(history.nudges).read, millis(first(history.nudges).readAt) >= today]).toStrictEqual([true, true]);
  }).pipe(Effect.provide(testCookout({ storage: "sqlite" }))),
);
