import type {
  HostSessionEntry,
  HostSessionEntryId,
  HostSessionToolCall,
} from "../../agent-sessions/host-session-asks.ts";
import { entryOnce, firstShown, noneShown } from "./images-once.ts";
import type { HostSessionImage } from "../../agent-sessions/host-session-images.ts";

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
  readonly images: readonly HostSessionImage[];
}

type TranscriptItem =
  | { readonly kind: "entry"; readonly entry: HostSessionEntry }
  | { readonly kind: "images"; readonly id: HostSessionEntryId; readonly images: readonly HostSessionImage[] }
  | {
      readonly kind: "steps";
      readonly id: HostSessionEntryId;
      readonly steps: readonly SessionStep[];
      readonly state: StepState;
      readonly from?: string;
      readonly to?: string;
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
const NO_IMAGES = 0;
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
    images: entry.images ?? [],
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

interface Bounds {
  readonly from?: string;
  readonly to?: string;
}

function boundsOf(from: string | null, to: string | null): Bounds {
  const found: { from?: string; to?: string } = {};
  if (from !== null) {
    found.from = from;
  }
  if (to !== null) {
    found.to = to;
  }
  return found;
}

function runOf(run: readonly SessionStep[], bounds: Bounds): readonly TranscriptItem[] {
  const [first = null] = run;
  if (first === null) {
    return [];
  }
  const steps: TranscriptItem = { id: first.id, kind: "steps", state: runStateOf(run), steps: run, ...bounds };
  const images = run.flatMap((step) => step.images);
  if (images.length === NO_IMAGES) {
    return [steps];
  }
  return [steps, { id: first.id, images, kind: "images" }];
}

interface Gathering {
  readonly items: readonly TranscriptItem[];
  readonly run: readonly SessionStep[];
  readonly before: string | null;
  readonly first: string | null;
  readonly last: string | null;
}

const FRESH: Gathering = { before: null, first: null, items: [], last: null, run: [] };

function stepAdded(gathering: Gathering, step: SessionStep, at: string | null): Gathering {
  return { ...gathering, first: gathering.first ?? at, last: at ?? gathering.last, run: [...gathering.run, step] };
}

function lineAdded(gathering: Gathering, entry: HostSessionEntry): Gathering {
  const at = entry.at ?? null;
  const bounds = boundsOf(gathering.before ?? gathering.first, at ?? gathering.last);
  return {
    ...FRESH,
    before: at,
    items: [...gathering.items, ...runOf(gathering.run, bounds), { entry, kind: "entry" }],
  };
}

function gathered(held: Gathering, entry: HostSessionEntry, running: HostSessionEntry | null): Gathering {
  if (entry.role === "tool") {
    return stepAdded(held, stepOf(entry, entry === running), entry.at ?? null);
  }
  return lineAdded(held, entry);
}

function itemsOf(entries: readonly HostSessionEntry[], running: HostSessionEntry | null): readonly TranscriptItem[] {
  let gathering = FRESH;
  for (const entry of entries) {
    gathering = gathered(gathering, entry, running);
  }
  const bounds = boundsOf(gathering.before ?? gathering.first, gathering.last);
  return [...gathering.items, ...runOf(gathering.run, bounds)];
}

function runningOf(transcript: Transcript): HostSessionEntry | null {
  if (!transcript.working) {
    return null;
  }
  return transcript.entries.at(MISSING) ?? null;
}

const SECOND = 1000;
const MINUTE = 60;
const HOUR = 3600;
const NOTHING = 0;

interface Span {
  readonly from: string;
  readonly to?: string;
}

function wordsOf(seconds: number): string {
  if (seconds < MINUTE) {
    return `${String(seconds)}s`;
  }
  if (seconds < HOUR) {
    return `${String(Math.floor(seconds / MINUTE))}m ${String(seconds % MINUTE)}s`;
  }
  return `${String(Math.floor(seconds / HOUR))}h ${String(Math.floor((seconds % HOUR) / MINUTE))}m`;
}

function spanOf(span: Span): string {
  const start = new Date(span.from).getTime();
  const end = new Date(span.to ?? Date.now()).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return "";
  }
  return wordsOf(Math.max(NOTHING, Math.round((end - start) / SECOND)));
}

function imagesOnce(items: readonly TranscriptItem[]): readonly TranscriptItem[] {
  const shown = noneShown();
  return items.flatMap((item): readonly TranscriptItem[] => {
    if (item.kind === "images") {
      const images = firstShown({ images: item.images, shown });
      if (images.length === NO_IMAGES) {
        return [];
      }
      return [{ ...item, images }];
    }
    if (item.kind === "entry") {
      return [{ entry: entryOnce({ entry: item.entry, shown }), kind: "entry" }];
    }
    return [item];
  });
}

function transcriptItems(transcript: Transcript): readonly TranscriptItem[] {
  return imagesOnce(itemsOf(transcript.entries, runningOf(transcript)));
}

export { type SessionStep, spanOf, type StepKind, type StepState, type TranscriptItem, transcriptItems };
