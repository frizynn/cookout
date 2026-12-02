import type { MouseEventHandler, ReactNode } from "react";
import { isLink } from "./is-link.ts";
import { useCallback } from "react";

interface SidebarFooterParts {
  readonly children: ReactNode;
  readonly onFollow: () => void;
}

export function SidebarFooter(parts: SidebarFooterParts): ReactNode {
  const { onFollow } = parts;
  const handleFollow = useCallback<MouseEventHandler>(
    (event) => {
      if (isLink(event.target)) {
        onFollow();
      }
    },
    [onFollow],
  );
  return (
    <div className="relative flex flex-col gap-2 border-t px-4 py-3" onClickCapture={handleFollow}>
      {parts.children}
    </div>
  );
}
