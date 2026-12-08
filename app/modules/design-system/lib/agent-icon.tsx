import type { ReactNode } from "react";

const PATHS = {
  activity: ["M22 12h-4l-3 9L9 3l-3 9H2"],
  back: ["m15 18-6-6 6-6"],
  book: ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z", "M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"],
  card: ["M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M8 8h8M8 12h8M8 16h5"],
  chat: ["M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"],
  check: ["M20 6 9 17l-5-5"],
  chevron: ["m6 9 6 6 6-6"],
  "circle-dashed": [
    "M10.1 2.18a10 10 0 0 1 3.8 0",
    "M13.9 21.82a10 10 0 0 1-3.8 0",
    "M17.61 3.72a10 10 0 0 1 2.69 2.7",
    "M2.18 13.9a10 10 0 0 1 0-3.8",
    "M20.28 17.61a10 10 0 0 1-2.7 2.69",
    "M21.82 10.1a10 10 0 0 1 0 3.8",
    "M3.72 6.39a10 10 0 0 1 2.7-2.69",
    "M6.39 20.28a10 10 0 0 1-2.69-2.7",
  ],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  close: ["M18 6 6 18", "M6 6l12 12"],
  columns: ["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M12 3v18"],
  computer: ["M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z", "M8 20h8", "M12 16v4"],
  down: ["M12 5v14", "m19 12-7 7-7-7"],
  eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  file: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6"],
  fold: ["m9 18 6-6-6-6"],
  folder: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
  hash: ["M4 9h16", "M4 15h16", "M10 3 8 21", "M16 3l-2 18"],
  info: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 11v5", "M12 8h.01"],
  lock: ["M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z", "M8 11V7a4 4 0 0 1 8 0v4"],
  panel: ["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M15 3v18"],
  pause: ["M8 5v14", "M16 5v14"],
  pencil: ["M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"],
  play: ["M7 4v16l13-8z"],
  plus: ["M12 5v14", "M5 12h14"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.3-4.3"],
  send: ["m22 2-7 20-4-9-9-4z", "M22 2 11 13"],
  server: [
    "M5 3h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
    "M5 14h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z",
  ],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"],
  slash: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "m5.7 5.7 12.6 12.6"],
  sparkle: [
    "M12 3v4",
    "M12 17v4",
    "M3 12h4",
    "M17 12h4",
    "m6 6 2.5 2.5",
    "m15.5 15.5 2.5 2.5",
    "m6 18 2.5-2.5",
    "m15.5 8.5 2.5-2.5",
  ],
  target: [
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
    "M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z",
    "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  ],
  terminal: ["m5 8 4 4-4 4", "M12 17h7"],
  trash: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"],
  user: ["M20 21a8 8 0 0 0-16 0", "M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"],
  users: [
    "M17 21a6 6 0 0 0-12 0",
    "M11 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M22 21a5 5 0 0 0-4-4.9",
    "M16 3.1a4 4 0 0 1 0 7.8",
  ],
  zap: ["M13 2 4 14h7l-1 8 9-12h-7z"],
} as const;

type AgentIconName = keyof typeof PATHS;

interface AgentIconParts {
  readonly name: AgentIconName;
  readonly size?: number;
}

const SIZE = 16;

export function AgentIcon(parts: AgentIconParts): ReactNode {
  const size = parts.size ?? SIZE;
  return (
    <svg
      aria-hidden="true"
      className="shrink-0"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
      width={size}
    >
      {PATHS[parts.name].map((path) => (
        <path d={path} key={path} />
      ))}
    </svg>
  );
}

export type { AgentIconName };
