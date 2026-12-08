import type {
  HostSessionEntry,
  HostSessionEntryId,
  HostSessionToolCall,
} from "../../agent-sessions/host-session-asks.ts";
import { expect, it } from "vitest";
import { spanOf, transcriptItems } from "../../format/index.ts";
import { isHostSessionEntryId } from "../../agent-sessions/host-session-asks.ts";

const NAMES = [
  "Edit",
  "Write",
  "Grep",
  "Glob",
  "WebFetch",
  "WebSearch",
  "Agent",
  "ToolSearch",
  "mcp__claude_ai_Claude_Docs__batch",
  "mcp__plugin_slack-awam_slack__conversations_add_message",
  "Something",
] as const;

function idOf(text: string): HostSessionEntryId {
  if (!isHostSessionEntryId(text)) {
    throw new Error(`not an entry ID: ${text}`);
  }
  return text;
}

function said(key: string, role: HostSessionEntry["role"], text: string): HostSessionEntry {
  return { id: idOf(key), role, text };
}

function called(key: string, text: string, tool: HostSessionToolCall): HostSessionEntry {
  return { id: idOf(key), role: "tool", text, tool };
}

it("draws a run of tool calls as one fold of steps between what the person and the agent say", {
  timeout: 1000,
}, () => {
  expect.hasAssertions();

  const items = transcriptItems({
    entries: [
      said("p", "person", "hola"),
      called("t1", "Bash · run the tests", {
        input: "pnpm test",
        name: "Bash",
        output: "ok",
        status: "ok",
        summary: "run the tests",
      }),
      called("t2", "mcp__railway__get-logs", { name: "mcp__railway__get-logs", status: "error", summary: "" }),
      said("a", "agent", "**Listo**"),
      called("t3", "Read · /a/b.ts", { name: "Read", status: "ok", summary: "/a/b.ts" }),
    ],
    working: false,
  });

  const [, run] = items;

  expect(items.map((item) => item.kind)).toStrictEqual(["entry", "steps", "entry", "steps"]);
  expect(run).toMatchObject({
    state: "error",
    steps: [
      { input: "pnpm test", kind: "terminal", output: "ok", state: "ok", summary: "run the tests", title: "Bash" },
      { kind: "mcp", state: "error", summary: "", title: "Railway · get logs" },
    ],
  });
});

it("names a call the way a person reads it, by its kind and its server for an MCP tool", { timeout: 1000 }, () => {
  expect.hasAssertions();

  const [run] = transcriptItems({
    entries: NAMES.map((name, index) => called(String(index), name, { name, summary: "" })),
    working: false,
  });

  expect(run).toMatchObject({
    kind: "steps",
    steps: [
      { kind: "edit", title: "Edit" },
      { kind: "edit", title: "Write" },
      { kind: "search", title: "Grep" },
      { kind: "search", title: "Glob" },
      { kind: "web", title: "WebFetch" },
      { kind: "web", title: "WebSearch" },
      { kind: "agent", title: "Agent" },
      { kind: "search", title: "ToolSearch" },
      { kind: "mcp", title: "Claude Docs · batch" },
      { kind: "mcp", title: "Slack · conversations add message" },
      { kind: "tool", title: "Something" },
    ],
  });
});

it("reads a host's one-line call when it sends no call, and marks the last call running while the session works", {
  timeout: 1000,
}, () => {
  expect.hasAssertions();

  const [run] = transcriptItems({
    entries: [said("t1", "tool", "Bash · Read the report"), said("t2", "tool", "mcp__railway__list-services")],
    working: true,
  });

  expect(run).toMatchObject({
    state: "running",
    steps: [
      { input: "", kind: "terminal", output: "", state: "done", summary: "Read the report", title: "Bash" },
      { kind: "mcp", state: "running", summary: "", title: "Railway · list services" },
    ],
  });
});

function stamp(seconds: string): string {
  return `2026-12-07T10:${seconds}.000Z`;
}

function at(key: string, role: HostSessionEntry["role"], seconds: string): HostSessionEntry {
  return { at: stamp(seconds), id: idOf(key), role, text: key };
}

it("knows when each run of steps began and ended, from the lines around it, and says how long it took", {
  timeout: 1000,
}, () => {
  expect.hasAssertions();

  const items = transcriptItems({
    entries: [
      at("p", "person", "00:00"),
      at("t1", "tool", "00:02"),
      at("t2", "tool", "00:09"),
      at("a", "agent", "00:12"),
      at("t3", "tool", "00:20"),
    ],
    working: true,
  });
  const runs = items.filter((item) => item.kind === "steps").map(({ from, to }) => ({ from, to }));

  expect(runs).toStrictEqual([
    { from: stamp("00:00"), to: stamp("00:12") },
    { from: stamp("00:12"), to: stamp("00:20") },
  ]);
  expect(
    [
      { from: stamp("00:00"), to: stamp("00:12") },
      { from: stamp("00:00"), to: stamp("04:05") },
      { from: "2026-12-07T10:00:00Z", to: "2026-12-07T11:02:00Z" },
      { from: stamp("00:05"), to: stamp("00:00") },
      { from: "never", to: stamp("00:00") },
    ].map((span: Readonly<{ from: string; to: string }>) => spanOf(span)),
  ).toStrictEqual(["12s", "4m 5s", "1h 2m", "0s", ""]);
});

function shownOf(item: ReturnType<typeof transcriptItems>[number]): readonly string[] | string {
  if (item.kind === "images") {
    return item.images.map((image) => image.ref);
  }
  if (item.kind === "entry") {
    return (item.entry.images ?? []).map((image) => image.ref);
  }
  return item.kind;
}

it("shows each image once, where it first shows, so a file made and then read isn't drawn again under the reply", {
  timeout: 1000,
}, () => {
  expect.hasAssertions();

  const made = { how: "made", name: "g.png", ref: "f:/x/g.png" } as const;
  const read = { how: "seen", name: "g.png", ref: "t12.0.0" } as const;
  const other = { how: "made", name: "h.png", ref: "f:/x/h.png" } as const;
  const pasted = { how: "seen", name: "pasted image", ref: "t3.1" } as const;
  const items = transcriptItems({
    entries: [
      { ...said("p1", "person", "hacé un png"), images: [pasted] },
      {
        ...called("t1", "Bash · python3 g.py", { name: "Bash", status: "ok", summary: "python3 g.py" }),
        images: [made],
      },
      { ...called("t2", "Read · /x/g.png", { name: "Read", status: "ok", summary: "/x/g.png" }), images: [read] },
      { ...said("a1", "agent", "Listo: /x/g.png y /x/h.png"), images: [made, other] },
      {
        ...called("t3", "Read · /x/h.png", { name: "Read", status: "ok", summary: "/x/h.png" }),
        images: [{ ...read, name: "h.png", ref: "t20.0.0" }],
      },
      { ...said("a2", "agent", "La volví a mirar"), images: [{ ...pasted, ref: "t30.1" }] },
    ],
    working: false,
  });

  expect(items.map((item) => shownOf(item))).toStrictEqual([
    ["t3.1"],
    "steps",
    ["f:/x/g.png"],
    ["f:/x/h.png"],
    "steps",
    ["t30.1"],
  ]);
});
