import { Effect, Fiber, Option, String as Str } from "effect";
import { TestCookout, answer, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import type { HostSessionId } from "../../../presence/index.ts";
import type { HostSessionPrompt } from "../../../agent-sessions/host-session-asks.ts";
import type { ReportHostSessionsRequest } from "../../../agent-sessions/host-sessions.ts";
import { isHostSessionId } from "../../../agent-sessions/host-sessions.ts";
import { request } from "../../../http/client.ts";

type HostSession = ReportHostSessionsRequest["sessions"][number];

const ASK_ID = /^.*?"id":"(?<id>[^"]+)".*$/su;

function sessionId(value: string): HostSessionId {
  return Option.getOrThrow(Option.liftPredicate(value, isHostSessionId));
}

const PLACE = { host: "box-1", session: "t1" };

const SHOP: HostSession = { id: sessionId("t1"), name: "shop", owner: "ada", state: "waiting" };

const QUESTIONS: HostSessionPrompt = {
  choices: ["Manzana", "Pera"],
  kind: "question",
  question: "¿Qué frutas te gustan?",
  questions: [
    {
      header: "Frutas",
      multiple: true,
      options: [
        { description: "Me gusta la manzana", label: "Manzana" },
        { description: "", label: "Pera" },
      ],
      question: "¿Qué frutas te gustan?",
    },
  ],
  ref: "toolu_1",
  tool: "AskUserQuestion",
};

const PLAN: HostSessionPrompt = {
  choices: ["Yes, and use auto mode", "Yes, manually approve edits", "Tell Claude what to change"],
  detail: "# Plan\n\n1. Agregar `resta`",
  kind: "plan",
  question: "Would you like to proceed?",
  ref: "toolu_2",
  tool: "ExitPlanMode",
  typed: "Tell Claude what to change",
};

const board = Effect.gen(function* boardWithAda() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", { kind: "human" });
  const service = yield* cookout.createIdentity("host-reporter", { owner: "admin" });
  return { ada, cookout, service };
});

it.effect.each([
  { ask: { kind: "answer", picks: [["Manzana", "Pera"], ["Martes"]], prompt: "toolu_1" }, waiting: QUESTIONS },
  {
    ask: { choice: "Tell Claude what to change", kind: "answer", prompt: "toolu_2", text: "Sumá un paso" },
    waiting: PLAN,
  },
] as const)(
  "an answer for one prompt reaches the host, and the prompt it waits on comes back whole",
  ({ ask, waiting }) =>
    Effect.gen(function* promptRoundTrip() {
      const on = yield* board;
      const [baseUrl, headers] = [on.cookout.url, { authorization: `Bearer ${on.service.token}` }];
      yield* answer(() => on.service.client.reportHostSessions("box-1", { sessions: [SHOP] }));
      const asking = yield* Effect.forkChild(answer(() => on.ada.client.askHostSession(PLACE, ask)));
      const collected = yield* answer(() =>
        request({ baseUrl, headers, method: "GET", path: "/v1/host-sessions/box-1/asks" }),
      );
      const body = { entries: [], kind: "transcript", waiting };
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

      expect(collected.json).toMatchObject({ asks: [{ ask, from: "ada" }] });
      expect(given).toStrictEqual(body);
    }).pipe(Effect.provide(testCookout())),
);
