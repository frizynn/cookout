import type { CookoutClient, EventStream, Message } from "../../../sdk/index.ts";
import { TestCookout, answer, testCookout } from "../../../testing/server.ts";
import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import type { Scope } from "effect";
import { TestClock } from "effect/testing";
import { inPane } from "../regions.ts";
import { openAt } from "../render.tsx";
import { pressed } from "../inbox-keys.ts";
import { watched } from "../watched.ts";

const NUDGE = "Quiet for 3 days";
const SETTLE = "30 millis";
const HUMAN = { kind: "human" } as const;
const NONE = 0;
const ONE = 1;
const OPEN_COUNTED = /^Open\s?\d+$/u;

interface Nudged {
  readonly ada: CookoutClient;
  readonly thread: Message;
}

const settled: Effect.Effect<void> = TestClock.withLive(Effect.sleep(SETTLE));

function inboxOpenFor(client: CookoutClient): Effect.Effect<void, never, Scope.Scope> {
  return Effect.gen(function* openInbox() {
    const { live, stream } = watched(client);
    openAt({ client, hash: "#/inbox", live });
    yield* Effect.acquireRelease(
      answer(() => stream),
      (events: EventStream) => answer(() => events.close()),
    );
    yield* answer(() => inPane().findByRole("link", { name: OPEN_COUNTED }));
  });
}

const nudgedLive: Effect.Effect<Nudged, never, TestCookout | Scope.Scope> = Effect.gen(function* nudgeAda() {
  const cookout = yield* TestCookout;
  const ada = yield* cookout.createIdentity("ada", HUMAN);
  yield* answer(() => ada.client.createChannel({ name: "grill" }));
  const { message: thread } = yield* answer(() =>
    ada.client.createMessage({ channel: "grill", text: "Who owns the release notes?" }),
  );
  yield* TestClock.adjust("71 hours");
  yield* inboxOpenFor(ada.client);
  yield* Effect.andThen(Effect.andThen(settled, TestClock.adjust("1 hour")), settled);
  yield* answer(() => inPane().findByText(NUDGE));
  return { ada: ada.client, thread };
});

function focusedName(): string {
  const focused = globalThis.document.activeElement;
  if (focused === null) {
    return "";
  }
  return focused.textContent;
}

const nudgeGone = answer(() => inPane().findByText("Nothing open"));

it.effect("j focuses a Needs you notice's first button, e marks it done, and u undoes it", () =>
  Effect.gen(function* doneAndUndo() {
    const { ada } = yield* nudgedLive;
    pressed("j");
    const focused = focusedName();
    pressed("e");
    yield* nudgeGone;
    const undo = yield* answer(() => inPane().findByRole("button", { name: "Undo" }));
    pressed("u");
    yield* answer(() => inPane().findByText(NUDGE));
    const { nudges } = yield* Effect.repeat(
      answer(() => ada.inbox()),
      { until: (inbox) => inbox.nudges.length > NONE },
    );

    expect([focused, undo.textContent, nudges.length]).toStrictEqual(["Close thread", "Undo", ONE]);
  }).pipe(Effect.scoped, Effect.provide(testCookout())),
);

it.effect("x on a focused Needs you notice closes its thread", () =>
  Effect.gen(function* closeWithX() {
    const { ada, thread } = yield* nudgedLive;
    pressed("j");
    pressed("x");
    yield* nudgeGone;
    const { parent } = yield* Effect.repeat(
      answer(() => ada.getThread(thread.id)),
      { until: (shown) => shown.parent.closedBy === "ada" },
    );

    expect(parent.closedBy).toBe("ada");
  }).pipe(Effect.scoped, Effect.provide(testCookout())),
);
