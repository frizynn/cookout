import { PANEL_ICON } from "./panel-icon-look.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface CloseLinkParts {
  readonly href: string;
  readonly label: string;
  readonly onFollow: (() => void) | null;
}

export function CloseLink(parts: CloseLinkParts): ReactNode {
  const { onFollow } = parts;
  const handleFollow = useCallback(() => {
    if (onFollow !== null) {
      onFollow();
    }
  }, [onFollow]);
  return (
    <a
      aria-label={parts.label}
      className={`order-2 max-md:order-first ${PANEL_ICON}`}
      href={parts.href}
      onClick={handleFollow}
    >
      <svg
        aria-hidden="true"
        className="h-3.5 w-3.5 max-md:h-4 max-md:w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        viewBox="0 0 16 16"
      >
        <path className="max-md:hidden" d="M3.5 3.5l9 9M12.5 3.5l-9 9" strokeLinecap="round" />
        <path className="md:hidden" d="M10 3.5L5.5 8l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
