import type { ReactNode } from "react";

export function ArrowUpIcon(): ReactNode {
  return (
    <svg
      aria-hidden="true"
      className="size-[16px]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 16 16"
    >
      <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
    </svg>
  );
}
