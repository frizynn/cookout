import type {
  HostSessionEntry,
  HostSessionEntryId,
  HostSessionToolCall,
} from "../../agent-sessions/host-session-asks.ts";

type StepKind = "terminal" | "edit" | "search" | "read" | "web" | "mcp" | "agent" | "tool";

type StepState = "running" | "ok" | "error" | "done";

interface SessionStep {
  readonly id: HostSessionEntryId;
  readonly kind: StepKind;
  readonly title: string;
  readonly summary: string;
  readonly input: string;
  readonly output: string;
  readonly state: StepState;
}

type TranscriptItem =
  | { readonly kind: "entry"; readonly entry: HostSessionEntry }
  | {
      readonly kind: "steps";
      readonly id: HostSessionEntryId;
      readonly steps: readonly SessionStep[];
      readonly state: StepState;
    };

interface Transcript {
  readonly entries: readonly HostSessionEntry[];
  readonly working: boolean;
}

const KINDS: readonly (readonly [RegExp, StepKind])[] = [
  [/^(?:bash|shell|bashoutput|killshell|monitor)$/u, "terminal"],
  [/^(?:edit|multiedit|write|notebookedit)$/u, "edit"],
  [/^(?:grep|glob|toolsearch|ls)$/u, "search"],
  [/^(?:read|notebookread|skill)$/u, "read"],
  [/^(?:webfetch|websearch)$/u, "web"],
  [/^(?:agent|task|sendmessage)$/u, "agent"],
  [/^mcp__/u, "mcp"],
];

const SEPARATOR = " · ";
const MCP = "mcp";
const MCP_PARTS = 3;
const MISSING = -1;
const START = 0;
const PREFIXES = /^(?:claude_ai_|plugin_[^_]+_)/u;
const SPACES = /[_-]+/gu;
const WORD_START = /(?<start>^|\s)\S/gu;

function kindOf(name: string): StepKind {
  const key = name.toLowerCase();
  for (const [pattern, kind] of KINDS) {
    if (pattern.test(key)) {
      return kind;
    }
  }
  return "tool";
}

function serverOf(server: string): string {
  return server
    .replace(PREFIXES, "")
    .replaceAll(SPACES, " ")
    .trim()
    .replaceAll(WORD_START, (start) => start.toUpperCase());
}

function titleOf(name: string): string {
  const parts = name.split("__");
  const [first = "", server = "", ...tool] = parts;
  if (first !== MCP || parts.length < MCP_PARTS) {
    return name;
  }
  return `${serverOf(server)}${SEPARATOR}${tool.join(" ").replaceAll(SPACES, " ").trim()}`;
}

function callOf(entry: HostSessionEntry): HostSessionToolCall {
  const given = entry.tool ?? null;
  if (given !== null) {
    return given;
  }
  const at = entry.text.indexOf(SEPARATOR);
  if (at === MISSING) {
    return { name: entry.text, summary: "" };
  }
  return { name: entry.text.slice(START, at), summary: entry.text.slice(at + SEPARATOR.length) };
}

function stateOf(call: HostSessionToolCall, running: boolean): StepState {
  const status = call.status ?? null;
  if (status !== null) {
    return status;
  }
  if (running) {
    return "running";
  }
  return "done";
}

function stepOf(entry: HostSessionEntry, running: boolean): SessionStep {
  const call = callOf(entry);
  return {
    id: entry.id,
    input: call.input ?? "",
    kind: kindOf(call.name),
    output: call.output ?? "",
    state: stateOf(call, running),
    summary: call.summary,
    title: titleOf(call.name),
  };
}

function runStateOf(steps: readonly SessionStep[]): StepState {
  const found = (["error", "running"] as const).find((state) => steps.some((step) => step.state === state)) ?? null;
  if (found !== null) {
    return found;
  }
  if (steps.every((step) => step.state === "ok")) {
    return "ok";
  }
  return "done";
}

function runOf(run: readonly SessionStep[]): readonly TranscriptItem[] {
  const [first = null] = run;
  if (first === null) {
    return [];
  }
  return [{ id: first.id, kind: "steps", state: runStateOf(run), steps: run }];
}

function itemsOf(entries: readonly HostSessionEntry[], running: HostSessionEntry | null): readonly TranscriptItem[] {
  const items: TranscriptItem[] = [];
  let run: SessionStep[] = [];
  for (const entry of entries) {
    if (entry.role === "tool") {
      run.push(stepOf(entry, entry === running));
    } else {
      items.push(...runOf(run), { entry, kind: "entry" });
      run = [];
    }
  }
  items.push(...runOf(run));
  return items;
}

function runningOf(transcript: Transcript): HostSessionEntry | null {
  if (!transcript.working) {
    return null;
  }
  return transcript.entries.at(MISSING) ?? null;
}

function transcriptItems(transcript: Transcript): readonly TranscriptItem[] {
  return itemsOf(transcript.entries, runningOf(transcript));
}

export { type SessionStep, type StepKind, type StepState, type TranscriptItem, transcriptItems };
