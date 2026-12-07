import type { ReactNode } from "react";

const PATHS = {
  agent: [
    "M12 8V4H8",
    "M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z",
    "M2 14h2",
    "M20 14h2",
    "M15 13v2",
    "M9 13v2",
  ],
  edit: [
    "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",
    "M18.4 2.6a2.1 2.1 0 0 1 3 3L12.4 14.6a2 2 0 0 1-.9.5l-2.9.8.8-2.9a2 2 0 0 1 .5-.9z",
  ],
  failed: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "m15 9-6 6", "m9 9 6 6"],
  fold: ["m9 18 6-6-6-6"],
  mcp: ["M12 22v-5", "M9 8V2", "M15 8V2", "M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"],
  open: ["m9 18 6-6-6-6"],
  read: [
    "M12 7v14",
    "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  ],
  running: ["M21 12a9 9 0 1 1-6.2-8.6"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.3-4.3"],
  terminal: ["m4 17 6-6-6-6", "M12 19h8"],
  tool: [
    "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z",
  ],
  web: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", "M2 12h20"],
} as const;

type StepIconName = keyof typeof PATHS;

const LOOKS: Readonly<Partial<Record<StepIconName, string>>> = {
  failed: "text-destructive",
  fold: "text-faint transition-transform duration-150 group-open/steps:rotate-90 motion-reduce:transition-none",
  open: "text-faint transition-transform duration-150 group-open/step:rotate-90 motion-reduce:transition-none",
  running: "animate-spin text-online motion-reduce:animate-none",
};

interface StepIconParts {
  readonly name: StepIconName;
}

export function StepIcon(parts: StepIconParts): ReactNode {
  const look = LOOKS[parts.name] ?? "text-muted-foreground";
  return (
    <svg
      aria-hidden="true"
      className={`size-[15px] shrink-0 ${look}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      {PATHS[parts.name].map((path) => (
        <path d={path} key={path} />
      ))}
    </svg>
  );
}

export type { StepIconName };
