import { Array as Arr, Effect, Fiber, Option, String as Str } from "effect";
import { TestCookout, answer, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import type { HostSessionId } from "../../../presence/index.ts";
import type { HostedPage } from "../../../agent-sessions/hosted-agents.ts";
import type { ReportHostSessionsRequest } from "../../../agent-sessions/host-sessions.ts";
import { isHostSessionId } from "../../../agent-sessions/host-sessions.ts";
import { request } from "../../../http/client.ts";

type HostSession = ReportHostSessionsRequest["sessions"][number];

const HUMAN = { kind: "human" } as const;
const ASK_ID = /^.*?"id":"(?<id>[^"]+)".*$/su;

function sessionId(value: string): HostSessionId {
  return Option.getOrThrow(Option.liftPredicate(value, isHostSessionId));
}

const RADAR: HostSession = {
  avatar: "https://example.com/radar.png",
  description: "Watches the market",
  id: sessionId("radar"),
  kind: "hosted",
  name: "Radar",
  owner: "ada",
  paused: false,
  state: "done",
  team: true,
};
const NOTES: HostSession = { id: sessionId("notes"), kind: "hosted", name: "Notes", owner: "ada", state: "done" };

const PAGE: HostedPage = {
  missing: ["memory"],
  settings: {
    description: "Watches the market",
    name: "Radar",
    paused: false,
    replies: "dm",
    replyChoices: [{ label: "Its owner's DM", value: "dm" }],
    team: true,
  },
  tasks: [{ active: true, does: "posts the summary", failures: 0, name: "summary", when: "mon 09:00" }],
};

const board = Effect.gen(function* boardWithPeople() {
  const cookout = yield* TestCookout;
  yield* cookout.createIdentity("ada", HUMAN);
  const bob = yield* cookout.createIdentity("bob", HUMAN);
  const service = yield* cookout.createIdentity("hosted-reporter", { owner: "admin" });
  return { bob, cookout, service };
});

it.effect("a team's hosted agent is seen by every person, a private one only by its owner and the admins", () =>
  Effect.gen(function* teamAgents() {
    const on = yield* board;
    yield* answer(() => on.service.client.reportHostSessions("helpers", { sessions: [RADAR, NOTES] }));
    const byBob = yield* answer(() => on.bob.client.listHostSessions());
    const byAdmin = yield* answer(() => on.cookout.client.listHostSessions());

    expect(byBob.hostSessions).toMatchObject([{ description: "Watches the market", kind: "hosted", team: true }]);
    expect(Arr.map(byAdmin.hostSessions, (session) => session.name)).toStrictEqual(["Notes", "Radar"]);
  }).pipe(Effect.provide(testCookout())),
);

it.effect(
  "a person's ask for a hosted agent's page reaches its host signed with their name, and the page comes back",
  () =>
    Effect.gen(function* hostedPage() {
      const on = yield* board;
      const [baseUrl, headers] = [on.cookout.url, { authorization: `Bearer ${on.service.token}` }];
      yield* answer(() => on.service.client.reportHostSessions("helpers", { sessions: [RADAR] }));
      const asking = yield* Effect.forkChild(
        answer(() => on.bob.client.askHostSession({ host: "helpers", session: "radar" }, { kind: "page" })),
      );
      const collected = yield* answer(() =>
        request({ baseUrl, headers, method: "GET", path: "/v1/host-sessions/helpers/asks" }),
      );
      yield* answer(() =>
        request({
          baseUrl,
          body: { kind: "page", page: PAGE },
          headers,
          method: "PUT",
          params: { ask: Str.replace(ASK_ID, "$<id>")(collected.text) },
          path: "/v1/host-session-asks/:ask",
        }),
      );
      const given = yield* Fiber.join(asking);

      expect(collected.json).toMatchObject({ asks: [{ ask: { kind: "page" }, from: "bob" }] });
      expect(given).toStrictEqual({ kind: "page", page: PAGE });
    }).pipe(Effect.provide(testCookout())),
);

it.effect(
  "an agent that ever reported a host's sessions stays marked as that host's reporter once its report is empty",
  () =>
    Effect.gen(function* reporterMarked() {
      const on = yield* board;
      const before = yield* answer(() => on.cookout.client.getIdentity("hosted-reporter"));
      yield* answer(() => on.service.client.reportHostSessions("helpers", { sessions: [RADAR] }));
      yield* answer(() => on.service.client.reportHostSessions("helpers", { sessions: [] }));
      const after = yield* answer(() => on.cookout.client.getIdentity("hosted-reporter"));
      const person = yield* answer(() => on.cookout.client.getIdentity("bob"));

      expect([
        "hostReporter" in before.identity,
        after.identity.kind === "agent" && after.identity.hostReporter,
        "hostReporter" in person.identity,
      ]).toStrictEqual([false, true, false]);
    }).pipe(Effect.provide(testCookout())),
);
