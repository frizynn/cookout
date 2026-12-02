import type { MouseEventHandler, ReactNode } from "react";
import { Segmented } from "./segmented.tsx";
import { isLink } from "./is-link.ts";
import { useCallback } from "react";

interface SidebarTabsParts {
  readonly label: string;
  readonly children: ReactNode;
  readonly onFollow: () => void;
}

export function SidebarTabs(parts: SidebarTabsParts): ReactNode {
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
    <div className="shrink-0 px-[12px] pb-[12px]" onClickCapture={handleFollow}>
      <Segmented label={parts.label}>{parts.children}</Segmented>
    </div>
  );
}
