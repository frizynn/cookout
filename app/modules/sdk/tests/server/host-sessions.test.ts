import { Array as Arr, Effect, Option } from "effect";
import type { CookoutClient, CookoutEvent, EventStream } from "../../index.ts";
import { TestCookout, answer, refusal, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import type { HostSessionId } from "../../../presence/index.ts";
import type { ReportHostSessionsRequest } from "../../../agent-sessions/host-sessions.ts";
import type { Scope } from "effect";
import { isHostSessionId } from "../../../agent-sessions/host-sessions.ts";

type HostSession = ReportHostSessionsRequest["sessions"][number];

const HUMAN = { kind: "human" } as const;
const FORBIDDEN = 403;

function sessionId(value: string): HostSessionId {
  return Option.getOrThrow(Option.liftPredicate(value, isHostSessionId));
}

const ADAS: HostSession = { folder: "/work/shop", id: sessionId("t1"), name: "shop", owner: "ada", state: "working" };
const BOBS: HostSession = { id: sessionId("t2"), name: "billing", owner: "bob", state: "done" };
const NOBODYS: HostSession = { id: sessionId("t3"), name: "scratch", state: "done" };

const board = Effect.gen(function* boardWithPeople() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", HUMAN);
  const bob = yield* cookout.createIdentity("bob", HUMAN);
  const service = yield* cookout.createIdentity("host-reporter", { owner: "admin" });
  const helper = yield* cookout.createIdentity("helper", { owner: "ada" });
  return { ada, bob, cookout, helper, service };
});

function names(listed: { readonly hostSessions: readonly HostSession[] }): readonly string[] {
  return Arr.map(listed.hostSessions, (session) => session.name);
}

function isPresence(next: Readonly<IteratorResult<CookoutEvent, unknown>>): boolean {
  return next.done !== true && next.value.type === "presence";
}

function nextEvent(events: EventStream): Effect.Effect<IteratorResult<CookoutEvent, unknown>> {
  const all = events[Symbol.asyncIterator]();
  return answer(() => all.next()).pipe(Effect.repeat({ while: isPresence }));
}

function watching(client: CookoutClient): Effect.Effect<EventStream, never, Scope.Scope> {
  return Effect.acquireRelease(
    answer(() => client.watch({ allChannels: true })),
    (events: EventStream) => answer(() => events.close()),
  );
}

it.effect(
  "an admin's reporter names any owner, and each person sees only their own sessions while an admin sees all",
  () =>
    Effect.gen(function* listedByOwner() {
      const on = yield* board;
      const reported = yield* answer(() =>
        on.service.client.reportHostSessions("box-1", { sessions: [ADAS, BOBS, NOBODYS] }),
      );
      const byAda = yield* answer(() => on.ada.client.listHostSessions());
      const byBob = yield* answer(() => on.bob.client.listHostSessions());
      const byAdmin = yield* answer(() => on.cookout.client.listHostSessions());

      expect(reported).toMatchObject({ host: "box-1", sessions: 3 });
      expect(byAda.hostSessions).toMatchObject([{ ...ADAS, host: "box-1", reportedBy: "host-reporter" }]);
      expect(names(byBob)).toStrictEqual(["billing"]);
      expect(names(byAdmin)).toStrictEqual(["billing", "scratch", "shop"]);
    }).pipe(Effect.provide(testCookout())),
);

it.effect(
  "anyone else's reporter reports only its owner's sessions, and two reporters of one host keep their own",
  () =>
    Effect.gen(function* ownedByReporter() {
      const on = yield* board;
      const refused = yield* refusal(() => on.helper.client.reportHostSessions("box-1", { sessions: [BOBS] }));
      yield* answer(() => on.helper.client.reportHostSessions("box-1", { sessions: [NOBODYS] }));
      yield* answer(() => on.service.client.reportHostSessions("box-1", { sessions: [BOBS] }));
      const byAda = yield* answer(() => on.ada.client.listHostSessions());
      const byAdmin = yield* answer(() => on.cookout.client.listHostSessions());

      expect(refused).toMatchObject({ code: "not_owner", status: FORBIDDEN });
      expect(byAda.hostSessions).toMatchObject([{ name: "scratch", owner: "ada", reportedBy: "helper" }]);
      expect(names(byAdmin)).toStrictEqual(["billing", "scratch"]);
    }).pipe(Effect.provide(testCookout())),
);

it.effect("a change to a host's report reaches each watcher as the list that watcher may see", () =>
  Effect.gen(function* liveList() {
    const on = yield* board;
    const events = yield* watching(on.bob.client);
    yield* answer(() => on.service.client.reportHostSessions("box-1", { sessions: [ADAS, BOBS] }));
    const first = yield* nextEvent(events);

    expect(first).toMatchObject({
      done: false,
      value: { hostSessions: [{ name: "billing", owner: "bob" }], type: "host-sessions" },
    });
  }).pipe(Effect.provide(testCookout())),
);
