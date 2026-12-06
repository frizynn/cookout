import type { ReactNode } from "react";

export function InfoIcon(): ReactNode {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      viewBox="0 0 16 16"
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 7.25v4M8 4.9v.1" strokeLinecap="round" />
    </svg>
  );
}
