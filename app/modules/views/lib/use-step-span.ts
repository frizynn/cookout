import type { SaidEntry, StepRun } from "./session-items.ts";
import { onTick } from "./use-time-ago.ts";
import { spanOf } from "../../format/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = {
  worked: (span: string) => `Worked for ${span}`,
  working: (span: string) => `Working for ${span}`,
} as const;

function doneSpan(run: StepRun): string | null {
  const [from, to] = [run.from ?? null, run.to ?? null];
  if (from === null || to === null) {
    return null;
  }
  return TEXT.worked(spanOf({ from, to }));
}

function runSpan(run: StepRun): string | null {
  const from = run.from ?? null;
  if (run.state !== "running" || from === null) {
    return doneSpan(run);
  }
  return TEXT.working(spanOf({ from }));
}

function useStepSpan(run: StepRun): string | null {
  return useSyncExternalStore(onTick, () => runSpan(run));
}

interface Turn {
  readonly entries: readonly SaidEntry[];
  readonly fallback: string;
}

function turnSpan({ entries, fallback }: Turn): string {
  const asked = entries.findLast((entry) => entry.role !== "agent" && entry.role !== "tool") ?? null;
  if (asked === null || typeof asked.at !== "string") {
    return fallback;
  }
  return TEXT.working(spanOf({ from: asked.at }));
}

function useWorkingFor(turn: Turn): string {
  return useSyncExternalStore(onTick, () => turnSpan(turn));
}

export { useStepSpan, useWorkingFor };
