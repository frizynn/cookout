import type { CSSProperties, ReactNode } from "react";
import { CollapseButton } from "./collapse-button.tsx";
import { PanelEdge } from "./panel-edge.tsx";
import type { SidebarParts } from "./parts.ts";

const NO_STYLE: CSSProperties = {};

function openStyle(open: boolean): string {
  if (open) {
    return "fixed inset-0 z-40 flex max-md:w-full max-md:pt-[env(safe-area-inset-top)] max-md:pb-[env(safe-area-inset-bottom)] max-md:motion-safe:animate-drawer-in md:relative md:shadow-none";
  }
  return "relative hidden md:flex";
}

function widthStyle(rail: boolean): string {
  if (rail) {
    return "w-12";
  }
  return "w-64 md:w-(--sidebar-width)";
}

function widthOf(rail: boolean, width: number): CSSProperties {
  if (rail) {
    return NO_STYLE;
  }
  const style: Readonly<Record<string, string>> = { "--sidebar-width": `${String(width)}px` };
  return style;
}

function headerStyle(rail: boolean): string {
  if (rail) {
    return "h-14 justify-center";
  }
  return "justify-between px-[16px] pt-[14px] pb-[10px] max-md:h-14 max-md:py-0 max-md:pl-12";
}

export function Sidebar(parts: SidebarParts): ReactNode {
  const handleToggle = parts.onToggleCollapsed;
  const handleFollowHome = parts.onFollowHome;
  const rail = parts.collapsed && !parts.open;
  return (
    <nav
      aria-label={parts.label}
      className={`${widthStyle(rail)} shrink-0 flex-col border-r bg-card md:m-2 md:rounded-2xl md:border md:border-edge ${openStyle(parts.open)}`}
      style={widthOf(rail, parts.edge.width)}
    >
      <div className={`flex shrink-0 items-center ${headerStyle(rail)}`}>
        {!rail && (
          <a
            className="rounded text-[14px] leading-[1.4] font-[650] hover:text-muted-foreground"
            href={parts.home}
            onClick={handleFollowHome}
          >
            {parts.title}
          </a>
        )}
        <CollapseButton collapsed={rail} onClick={handleToggle} />
      </div>
      {!rail && parts.children}
      {!rail && <PanelEdge edge={parts.edge} />}
    </nav>
  );
}
