import type { CSSProperties, ReactNode } from "react";
import { PanelEdge } from "./panel-edge.tsx";
import { SidebarHeader } from "./sidebar-header.tsx";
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

export function Sidebar(parts: SidebarParts): ReactNode {
  const rail = parts.collapsed && !parts.open;
  return (
    <nav
      aria-label={parts.label}
      className={`${widthStyle(rail)} shrink-0 flex-col border-r bg-card md:m-2 md:rounded-2xl md:border md:border-edge ${openStyle(parts.open)}`}
      style={widthOf(rail, parts.edge.width)}
    >
      <SidebarHeader rail={rail} sidebar={parts} />
      {!rail && parts.children}
      {!rail && <PanelEdge edge={parts.edge} />}
    </nav>
  );
}
