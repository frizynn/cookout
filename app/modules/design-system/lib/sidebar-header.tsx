import { CollapseButton } from "./collapse-button.tsx";
import { InboxButton } from "./inbox-button.tsx";
import type { ReactNode } from "react";
import type { SidebarParts } from "./parts.ts";

interface SidebarHeaderParts {
  readonly rail: boolean;
  readonly sidebar: SidebarParts;
}

function headerStyle(rail: boolean): string {
  if (rail) {
    return "h-14 justify-center";
  }
  return "justify-between px-[16px] pt-[14px] pb-[10px] max-md:h-14 max-md:py-0 max-md:pl-12";
}

export function SidebarHeader({ rail, sidebar }: SidebarHeaderParts): ReactNode {
  const handleToggle = sidebar.onToggleCollapsed;
  const handleFollowHome = sidebar.onFollowHome;
  const { inbox } = sidebar;
  return (
    <div className={`flex shrink-0 items-center ${headerStyle(rail)}`}>
      {!rail && (
        <a
          className="rounded text-[14px] leading-[1.4] font-[650] hover:text-muted-foreground"
          href={sidebar.home}
          onClick={handleFollowHome}
        >
          {sidebar.title}
        </a>
      )}
      <div className="flex items-center gap-[6px]">
        {!rail && (
          <InboxButton
            current={inbox.current}
            forYou={inbox.forYou}
            href={inbox.href}
            onFollow={handleFollowHome}
            unread={inbox.unread}
          />
        )}
        <CollapseButton collapsed={rail} onClick={handleToggle} />
      </div>
    </div>
  );
}
