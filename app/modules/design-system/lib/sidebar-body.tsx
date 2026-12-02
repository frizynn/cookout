import type { MouseEventHandler, ReactNode } from "react";
import { isLink } from "./is-link.ts";
import { useCallback } from "react";

interface SidebarBodyParts {
  readonly children: ReactNode;
  readonly onFollow: () => void;
}

export function SidebarBody(parts: SidebarBodyParts): ReactNode {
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
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[12px] pb-[12px]" onClickCapture={handleFollow}>
      {parts.children}
    </div>
  );
}
