import type { transcriptItems } from "../../format/index.ts";

type TranscriptItem = ReturnType<typeof transcriptItems>[number];

type StepRun = Extract<TranscriptItem, { readonly kind: "steps" }>;

type SaidEntry = Extract<TranscriptItem, { readonly kind: "entry" }>["entry"];

type SessionStep = StepRun["steps"][number];

type StepState = SessionStep["state"];

export type { SaidEntry, SessionStep, StepRun, StepState, TranscriptItem };
