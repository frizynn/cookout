import { adminClient, newIdentity } from "./identities.ts";
import { expect, it, onTestFinished } from "vitest";
import { fireEvent, waitFor } from "@testing-library/react";
import type { HostSessionId } from "../../presence/index.ts";
import { alertSaying } from "./alerts.ts";
import { inPane } from "./regions.ts";
import { isHostSessionId } from "../../agent-sessions/host-sessions.ts";
import { openAt } from "./render.tsx";
import { request } from "../../http/client.ts";
import { webTestCookout } from "../../../../scripts/web-test-server.ts";

interface Heard {
  readonly ask: string;
  readonly kind: string;
}

interface Hosting {
  readonly host: string;
  readonly agent: string;
  readonly state: "working" | "done";
  readonly stop: object;
}

interface Answering {
  readonly host: string;
  readonly token: string;
  readonly heard: (kind: string) => void;
  readonly stop: object;
}

const REASON = "Sólo van imágenes PNG, JPEG, GIF o WebP: esa no es una.";
const STOP_REASON = "Eco está haciendo algo que pidió otra persona: lo para sólo quien lo pidió.";
const STOPPED = { kind: "done" } as const;
const NOT_STOPPED = { kind: "refused", reason: STOP_REASON } as const;
const ENDS_THE_HOST = "screen";

const PAGE = {
  settings: {
    description: "Answers in its chat",
    name: "Eco",
    paused: false,
    replies: "dm",
    replyChoices: [{ label: "Its owner's DM", value: "dm" }],
    team: true,
  },
  tasks: [],
};

function sessionIdOf(value: string): HostSessionId {
  if (!isHostSessionId(value)) {
    throw new Error(`Not a session ID: ${value}`);
  }
  return value;
}

function answerOf(kind: string, stop: object): object {
  if (kind === ENDS_THE_HOST) {
    return { kind: ENDS_THE_HOST, text: "" };
  }
  if (kind === "transcript") {
    return { entries: [], kind: "transcript" };
  }
  if (kind === "page") {
    return { kind: "page", page: PAGE };
  }
  if (kind === "stop") {
    return stop;
  }
  return { kind: "refused", reason: REASON };
}

function fieldOf(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  return Reflect.get(value, key);
}

function heardOf(item: unknown): readonly Heard[] {
  const ask = fieldOf(item, "id");
  const kind = fieldOf(fieldOf(item, "ask"), "kind");
  if (typeof ask !== "string" || typeof kind !== "string") {
    return [];
  }
  return [{ ask, kind }];
}

function asksIn(json: unknown): readonly Heard[] {
  const asks = fieldOf(json, "asks");
  if (!Array.isArray(asks)) {
    return [];
  }
  return asks.flatMap((item: unknown) => heardOf(item));
}

async function answered(heard: Heard, hosting: Answering): Promise<void> {
  hosting.heard(heard.kind);
  await request({
    baseUrl: webTestCookout().url,
    body: answerOf(heard.kind, hosting.stop),
    headers: { authorization: `Bearer ${hosting.token}` },
    method: "PUT",
    params: { ask: heard.ask },
    path: "/v1/host-session-asks/:ask",
  });
}

async function answering(hosting: Answering): Promise<void> {
  const collected = await request({
    baseUrl: webTestCookout().url,
    headers: { authorization: `Bearer ${hosting.token}` },
    method: "GET",
    params: { host: hosting.host },
    path: "/v1/host-sessions/:host/asks",
  });
  const asks = asksIn(collected.json);
  await Promise.all(
    asks.map(async (heard) => {
      await answered(heard, hosting);
    }),
  );
  if (asks.some((heard) => heard.kind === ENDS_THE_HOST)) {
    return;
  }
  await answering(hosting);
}

async function hostedAgent({ agent, host, state, stop }: Hosting): Promise<readonly string[]> {
  const reporter = await newIdentity({ kind: "agent", name: `${agent}-reporter`, owner: "admin" });
  const session = sessionIdOf(agent);
  await reporter.client.reportHostSessions(host, {
    sessions: [{ id: session, kind: "hosted", name: "Eco", owner: "admin", state, team: true }],
  });
  const asked: string[] = [];
  const hosting = answering({
    heard: (kind) => {
      asked.push(kind);
    },
    host,
    stop,
    token: reporter.token,
  });
  const close = openAt({ client: adminClient(), hash: `#/bots/${host}/${agent}` });
  onTestFinished(async () => {
    close();
    await adminClient().askHostSession({ host, session }, { kind: ENDS_THE_HOST });
    await hosting;
  });
  return asked;
}

it("a hosted agent's chat says why its host refused a message, not only that it wasn't sent", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  await hostedAgent({ agent: "web-hosted-refused", host: "web-hosted-refused-host", state: "done", stop: STOPPED });
  const box = await inPane().findByRole("textbox", { name: "Escribile a Eco" });
  fireEvent.change(box, { target: { value: "mirá este dibujo" } });
  fireEvent.click(await inPane().findByRole("button", { name: "Enviar" }));

  await expect(inPane().findByText(`No se mandó: ${REASON}`)).resolves.toBeDefined();
});

it("while a hosted agent works, its chat's Stop beside the box asks its host to stop it", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedAgent({
    agent: "web-hosted-stop",
    host: "web-hosted-stop-host",
    state: "working",
    stop: STOPPED,
  });
  fireEvent.click(await inPane().findByRole("button", { name: "Parar" }));

  await waitFor(() => {
    expect(asked).toContain("stop");
  });
});

it("a Stop its host refuses, as another person's run, says why in the hosted agent's chat", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  await hostedAgent({
    agent: "web-hosted-not-stopped",
    host: "web-hosted-not-stopped-host",
    state: "working",
    stop: NOT_STOPPED,
  });
  fireEvent.click(await inPane().findByRole("button", { name: "Parar" }));

  await expect(alertSaying(STOP_REASON)).resolves.toBeDefined();
});
