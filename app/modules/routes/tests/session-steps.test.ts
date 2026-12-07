import type {
  HostSessionEntry,
  HostSessionEntryId,
  HostSessionToolCall,
} from "../../agent-sessions/host-session-asks.ts";
import { expect, it } from "vitest";
import { isHostSessionEntryId } from "../../agent-sessions/host-session-asks.ts";
import { transcriptItems } from "../../format/index.ts";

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
