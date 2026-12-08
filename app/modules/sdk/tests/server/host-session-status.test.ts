import { Effect, Fiber, Option, String as Str } from "effect";
import { TestCookout, answer, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import type { HostSessionId } from "../../../presence/index.ts";
import type { HostSessionStatus } from "../../../agent-sessions/host-session-asks.ts";
import type { ReportHostSessionsRequest } from "../../../agent-sessions/host-sessions.ts";
import { isHostSessionId } from "../../../agent-sessions/host-sessions.ts";
import { request } from "../../../http/client.ts";

type HostSession = ReportHostSessionsRequest["sessions"][number];

const ASK_ID = /^.*?"id":"(?<id>[^"]+)".*$/su;

function sessionId(value: string): HostSessionId {
  return Option.getOrThrow(Option.liftPredicate(value, isHostSessionId));
}

const PLACE = { host: "box-1", session: "t1" };

const SHOP: HostSession = { background: 3, id: sessionId("t1"), name: "shop", owner: "ada", state: "done" };

const STATUS: HostSessionStatus = {
  context: { percent: 48, size: 1_000_000, tokens: 191_485 },
  goal: "Que los tests pasen",
  limitedUntil: "2026-12-08T02:10:00Z",
  limits: { fiveHour: { percent: 54, resetsAt: "2026-12-08T02:10:00Z" } },
  tasks: [{ name: "Revisar el PR", task: "a1" }],
  turn: "waiting",
  waitingFor: "permission prompt",
};

const board = Effect.gen(function* boardWithAda() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", { kind: "human" });
  const service = yield* cookout.createIdentity("host-reporter", { owner: "admin" });
  return { ada, cookout, service };
});

it.effect.each([
  { ask: { kind: "transcript" }, body: { entries: [], kind: "transcript", status: STATUS } },
  { ask: { kind: "stop" }, body: { kind: "done" } },
  { ask: { images: [{ data: "iVBORw0KGgo=", type: "image/png" }], kind: "message", text: "" }, body: { kind: "done" } },
] as const)(
  "a session's status, a stop and a message of only an image cross the board whole, and its list keeps how much runs in the background",
  ({ ask, body }) =>
    Effect.gen(function* statusRoundTrip() {
      const on = yield* board;
      const [baseUrl, headers] = [on.cookout.url, { authorization: `Bearer ${on.service.token}` }];
      const listed = yield* answer(() =>
        on.service.client
          .reportHostSessions("box-1", { sessions: [SHOP] })
          .then(() => on.ada.client.listHostSessions()),
      );
      const asking = yield* Effect.forkChild(answer(() => on.ada.client.askHostSession(PLACE, ask)));
      const collected = yield* answer(() =>
        request({ baseUrl, headers, method: "GET", path: "/v1/host-sessions/box-1/asks" }),
      );
      yield* answer(() =>
        request({
          baseUrl,
          body,
          headers,
          method: "PUT",
          params: { ask: Str.replace(ASK_ID, "$<id>")(collected.text) },
          path: "/v1/host-session-asks/:ask",
        }),
      );
      const given = yield* Fiber.join(asking);

      expect(listed).toMatchObject({ hostSessions: [{ background: 3, id: "t1" }] });
      expect(collected.json).toMatchObject({ asks: [{ ask, from: "ada" }] });
      expect(given).toStrictEqual(body);
    }).pipe(Effect.provide(testCookout())),
);
