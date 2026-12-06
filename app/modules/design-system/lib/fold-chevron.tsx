import type { ReactNode } from "react";

interface FoldChevronParts {
  readonly open: boolean;
}

const TURNED = "size-3 transition-transform motion-reduce:transition-none";

function turnOf(open: boolean): string {
  if (open) {
    return TURNED;
  }
  return `${TURNED} -rotate-90`;
}

export function FoldChevron(parts: FoldChevronParts): ReactNode {
  return (
    <svg
      aria-hidden="true"
      className={turnOf(parts.open)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 16 16"
    >
      <path d="M4.5 6.5 8 10l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
