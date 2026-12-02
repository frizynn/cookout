import type { ReactNode } from "react";

const PATHS = {
  close: "M4 4l8 8M12 4l-8 8",
  folder: "M2 4.5c0-.6.4-1 1-1h3l1.5 1.5H13c.6 0 1 .4 1 1V12c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1z",
  open: "M4.5 6.5 8 10l3.5-3.5",
  pencil: "M10.5 3.5l2 2L6 12H4v-2z",
  plus: "M8 3v10M3 8h10",
} as const;

interface SmallIconProps {
  readonly shape: keyof typeof PATHS;
  readonly turned?: boolean;
}

function turnOf(turned: boolean): string {
  if (turned) {
    return "-rotate-90";
  }
  return "";
}

export function SmallIcon(props: SmallIconProps): ReactNode {
  return (
    <svg
      aria-hidden="true"
      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${turnOf(props.turned ?? false)}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 16 16"
    >
      <path d={PATHS[props.shape]} />
    </svg>
  );
}
