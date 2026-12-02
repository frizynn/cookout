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
    <div
      className="relative flex items-center gap-[4px] border-t border-edge px-[16px] py-[12px]"
      data-look="me"
      onClickCapture={handleFollow}
    >
      {parts.children}
    </div>
  );
}
