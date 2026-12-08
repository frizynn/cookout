import { adminClient, newIdentity } from "./identities.ts";
import { expect, it, onTestFinished } from "vitest";
import { fireEvent, waitFor, within } from "@testing-library/react";
import type { CookoutClient } from "../../sdk/index.ts";
import type { HostSessionId } from "../../presence/index.ts";
import { inHostedPanel } from "./regions.ts";
import { isHostSessionId } from "../../agent-sessions/host-sessions.ts";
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
}

const ENDS_THE_HOST = "screen";
const NOTES = "# Notas\n\nLo que aprendió.";

const PAGE = {
  avatars: [{ name: "Ana", url: "https://example.com/ana.png" }],
  memory: { common: [], files: [{ bytes: 24, name: "NOTAS.md", shared: false, title: "Notas" }] },
  permissions: {
    computer: "none",
    computerChoices: [
      { label: "Ninguna", value: "none" },
      { label: "Una propia", value: "own" },
    ],
    level: "read",
    toolChoices: [
      { name: "git", title: "Leer el código", writes: false },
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

function answerOf(ask: Readonly<Record<string, unknown>>): object {
  if (ask["kind"] === ENDS_THE_HOST) {
    return { kind: ENDS_THE_HOST, text: "" };
  }
  if (ask["kind"] === "transcript") {
    return { entries: [], kind: "transcript" };
  }
  if (ask["kind"] === "read") {
    return { kind: "text", text: NOTES, version: "v1" };
  }
  return { kind: "page", page: PAGE };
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
    body: answerOf(heard.ask),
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

async function hostedPanel(
  agent: string,
  section: string,
  viewer: CookoutClient = adminClient(),
): Promise<readonly Readonly<Record<string, unknown>>[]> {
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

function changes(asked: readonly Readonly<Record<string, unknown>>[]): readonly Readonly<Record<string, unknown>>[] {
  return asked.filter((ask) => ask["kind"] === "change");
}

function askBeforeWithBothTools(): void {
  const form = within(document.body);
  fireEvent.click(form.getByRole("radio", { name: /Preguntar antes/u }));
  fireEvent.click(form.getByRole("checkbox", { name: /Leer el código/u }));
  fireEvent.click(form.getByRole("checkbox", { name: /Crear tickets/u }));
}

it("a bot's permissions save only once changed, count what it does alone, and send the level, tools and computer", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel("web-hosted-permissions", "permissions");
  const form = within(await within(document.body).findByRole("form", { name: "Permisos" }));
  const save = form.getByRole("button", { name: "Guardar" });
  const before = save.hasAttribute("disabled");
  askBeforeWithBothTools();

  expect([before, save.hasAttribute("disabled"), form.getByText("hace solo").textContent]).toStrictEqual([
    true,
    false,
    "1hace solo",
  ]);

  fireEvent.click(save);
  await waitFor(() => {
    expect(changes(asked)).toContainEqual(
      expect.objectContaining({
        action: "permissions",
        fields: { computer: "none", level: "ask", tools: "git,tracker" },
      }),
    );
  });
});

it("a bot's memory file opens in the panel and saves its text, version and whether every bot reads it", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel("web-hosted-memory", "memory");
  fireEvent.click(await within(document.body).findByRole("button", { name: "Abrir NOTAS.md" }));
  const form = within(await within(document.body).findByRole("form", { name: "Editar NOTAS.md" }));
  fireEvent.click(form.getByRole("checkbox", { name: /Todos los bots lo leen/u }));
  fireEvent.click(form.getByRole("button", { name: "Guardar" }));

  await waitFor(() => {
    expect(changes(asked)).toContainEqual(
      expect.objectContaining({
        action: "memory-write",
        fields: { shared: "yes", text: NOTES, version: "v1" },
        target: "NOTAS.md",
      }),
    );
  });
});

it("a catalog skill's switch turns it on for the bot", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel("web-hosted-skills", "skills");
  fireEvent.click(await within(document.body).findByRole("switch", { name: "Plain words" }));

  await waitFor(() => {
    expect(changes(asked)).toContainEqual(expect.objectContaining({ action: "skill-add", target: "plain" }));
  });
});

const CARD = "Ficha";

async function renamed(text: string): Promise<void> {
  fireEvent.click(await inHostedPanel(CARD).findByRole("button", { name: "Editar el nombre" }));
  const form = within(inHostedPanel(CARD).getByRole("form", { name: "Nombre del bot" }));
  fireEvent.change(form.getByRole("textbox"), { target: { value: text } });
  fireEvent.click(form.getByRole("button", { name: "Save" }));
}

async function pictured(face: string): Promise<void> {
  fireEvent.click(await inHostedPanel(CARD).findByRole("button", { name: "Editar la foto" }));
  const faces = within(await inHostedPanel(CARD).findByRole("form", { name: "Foto del bot" }));
  fireEvent.click(faces.getByRole("radio", { name: face }));
  fireEvent.click(faces.getByRole("button", { name: "Guardar" }));
}

it("a bot's owner changes its name where it stands and its picture from the pencils in its card", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const asked = await hostedPanel("web-hosted-head", "card");
  await renamed("Eco nuevo");
  await waitFor(() => {
    expect(changes(asked)).toContainEqual(expect.objectContaining({ action: "edit", fields: { name: "Eco nuevo" } }));
  });
  await pictured("Ana");

  await waitFor(() => {
    expect(changes(asked)).toContainEqual(expect.objectContaining({ action: "edit", fields: { avatar: "Ana" } }));
  });
});

it("a person who neither owns the bot nor is an admin sees no pencil on its picture or name", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const viewer = await newIdentity({ kind: "human", name: "web-hosted-head-viewer" });
  await hostedPanel("web-hosted-head-other", "card", viewer.client);
  const panel = inHostedPanel(CARD);
  await panel.findByRole("button", { name: "Pausar" });

  expect([
    panel.queryByRole("button", { name: "Editar el nombre" }),
    panel.queryByRole("button", { name: "Editar la foto" }),
  ]).toStrictEqual([null, null]);
});
