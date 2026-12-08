import { adminClient, newIdentity } from "./identities.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import type { HostSessionId } from "../../presence/index.ts";
import { isHostSessionId } from "../../agent-sessions/host-sessions.ts";
import { onTestFinished } from "vitest";
import { openAt } from "./render.tsx";
import { request } from "../../http/client.ts";
import { webTestCookout } from "../../../../scripts/web-test-server.ts";

interface Heard {
  readonly asking: string;
  readonly ask: Readonly<Record<string, unknown>>;
}

interface Answering {
  readonly host: string;
  readonly token: string;
  readonly heard: (ask: Readonly<Record<string, unknown>>) => void;
  readonly page: () => object;
}

const ENDS_THE_HOST = "screen";
const NOTES = "# Notes\n\nWhat it learned.";

const PAGE = {
  avatars: [{ name: "Ana", url: "https://example.com/ana.png" }],
  memory: { common: [], files: [{ bytes: 24, name: "NOTES.md", shared: false, title: "Notes" }] },
  permissions: {
    computer: "none",
    computerChoices: [
      { label: "Ninguna", value: "none" },
      { label: "Una propia", value: "own" },
    ],
    level: "read",
    toolChoices: [
      { name: "git", title: "Read the code", writes: false },
      { name: "tracker", title: "Crear tickets", writes: true },
    ],
    tools: [],
  },
  settings: {
    description: "Answers in its chat",
    name: "Eco",
    paused: false,
    replies: "dm",
    replyChoices: [{ label: "Its owner's DM", value: "dm" }],
    team: true,
  },
  skills: {
    available: [{ description: "Writes plainly", slug: "plain", title: "Plain words" }],
    own: [],
    using: [],
  },
  tasks: [],
};

function sessionIdOf(value: string): HostSessionId {
  if (!isHostSessionId(value)) {
    throw new Error(`Not a session ID: ${value}`);
  }
  return value;
}

function fieldOf(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  return Reflect.get(value, key);
}

function recordOf(value: unknown): Readonly<Record<string, unknown>> {
  if (typeof value !== "object" || value === null) {
    return {};
  }
  return Object.fromEntries(Object.entries(value));
}

function heardOf(item: unknown): readonly Heard[] {
  const asking = fieldOf(item, "id");
  if (typeof asking !== "string") {
    return [];
  }
  return [{ ask: recordOf(fieldOf(item, "ask")), asking }];
}

function answerOf(ask: Readonly<Record<string, unknown>>, page: () => object): object {
  if (ask["kind"] === ENDS_THE_HOST) {
    return { kind: ENDS_THE_HOST, text: "" };
  }
  if (ask["kind"] === "transcript") {
    return { entries: [], kind: "transcript" };
  }
  if (ask["kind"] === "read") {
    return { kind: "text", text: NOTES, version: "v1" };
  }
  return { kind: "page", page: page() };
}

function heardIn(asks: unknown): readonly Heard[] {
  if (!Array.isArray(asks)) {
    return [];
  }
  return asks.flatMap((item: unknown) => heardOf(item));
}

async function answered(heard: Heard, hosting: Answering): Promise<void> {
  hosting.heard(heard.ask);
  await request({
    baseUrl: webTestCookout().url,
    body: answerOf(heard.ask, hosting.page),
    headers: { authorization: `Bearer ${hosting.token}` },
    method: "PUT",
    params: { ask: heard.asking },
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
  const heard = heardIn(fieldOf(collected.json, "asks"));
  await Promise.all(
    heard.map(async (one) => {
      await answered(one, hosting);
    }),
  );
  if (heard.some((one) => one.ask["kind"] === ENDS_THE_HOST)) {
    return;
  }
  await answering(hosting);
}

function changes(asked: readonly Readonly<Record<string, unknown>>[]): readonly Readonly<Record<string, unknown>>[] {
  return asked.filter((ask) => ask["kind"] === "change");
}

function savedPage(asked: readonly Readonly<Record<string, unknown>>[]): object {
  let page: object = PAGE;
  for (const ask of changes(asked)) {
    if (ask["action"] === "permissions") {
      const fields = recordOf(ask["fields"]);
      const tools = String(fields["tools"]).split(",").filter(Boolean);
      page = { ...PAGE, permissions: { ...PAGE.permissions, level: fields["level"], tools } };
    }
  }
  return page;
}

interface Opening {
  readonly agent: string;
  readonly section: string;
  readonly viewer?: CookoutClient;
}

async function hostedPanel({
  agent,
  section,
  viewer = adminClient(),
}: Opening): Promise<readonly Readonly<Record<string, unknown>>[]> {
  const host = `${agent}-host`;
  const reporter = await newIdentity({ kind: "agent", name: `${agent}-reporter`, owner: "admin" });
  const session = sessionIdOf(agent);
  await reporter.client.reportHostSessions(host, {
    sessions: [{ id: session, kind: "hosted", name: "Eco", owner: "admin", state: "done", team: true }],
  });
  const asked: Readonly<Record<string, unknown>>[] = [];
  const hosting = answering({
    heard: (ask) => {
      asked.push(ask);
    },
    host,
    page: () => savedPage(asked),
    token: reporter.token,
  });
  globalThis.localStorage.setItem("cookout-hosted-panel", JSON.stringify({ open: true, section }));
  const close = openAt({ client: viewer, hash: `#/bots/${host}/${agent}` });
  onTestFinished(async () => {
    close();
    await adminClient().askHostSession({ host, session }, { kind: ENDS_THE_HOST });
    await hosting;
  });
  return asked;
}

export { changes, hostedPanel, NOTES };
