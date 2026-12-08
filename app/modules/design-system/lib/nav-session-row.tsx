import { BackgroundCount } from "./background-count.tsx";
import type { NavDrop } from "./nav-drop.ts";
import { NavRow } from "./nav-row.tsx";
import type { ReactNode } from "react";
import { StatusPill } from "./status-pill.tsx";
import { TwoLines } from "./two-lines.tsx";

interface NavSessionRowParts {
  readonly shown: string;
  readonly detail: string;
  readonly state: string;
  readonly tone: "green" | "amber" | "gray";
  readonly background: number;
  readonly href: string;
  readonly current: boolean;
  readonly drop: NavDrop | null;
}

function lookOf(current: boolean): string {
  const shape =
    "flex min-h-[36px] min-w-0 flex-1 items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] hover:bg-hover max-md:min-h-12";
  if (current) {
    return `${shape} bg-accent`;
  }
  return shape;
}

function currentOf(current: boolean): "page" | false {
  if (current) {
    return "page";
  }
  return false;
}

const NONE = 0;

function labelOf(parts: NavSessionRowParts): string {
  if (parts.background > NONE) {
    return `${parts.shown}, ${parts.state}, ${String(parts.background)} in the background`;
  }
  return `${parts.shown}, ${parts.state}`;
}

export function NavSessionRow(parts: NavSessionRowParts): ReactNode {
  return (
    <NavRow drop={parts.drop}>
      <a
        aria-current={currentOf(parts.current)}
        aria-label={labelOf(parts)}
        className={lookOf(parts.current)}
        data-look="row"
        draggable={false}
        href={parts.href}
      >
        <TwoLines detail={parts.detail} title={parts.shown} />
        <BackgroundCount count={parts.background} />
        <StatusPill label={parts.state} tone={parts.tone} />
      </a>
    </NavRow>
  );
}
