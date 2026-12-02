import type { ReactNode } from "react";
import { segmentLook } from "./segment-look.ts";

interface SegmentLinkParts {
  readonly label: string;
  readonly href: string;
  readonly current: boolean;
  readonly marked: boolean;
  readonly children?: ReactNode;
}

function currentOf(current: boolean): "page" | false {
  if (current) {
    return "page";
  }
  return false;
}

function textOf(marked: boolean): string {
  if (marked) {
    return "truncate font-semibold";
  }
  return "truncate";
}

export function SegmentLink(parts: SegmentLinkParts): ReactNode {
  return (
    <a aria-current={currentOf(parts.current)} className={segmentLook(parts.current)} href={parts.href}>
      <span className={textOf(parts.marked)}>{parts.label}</span>
      {parts.children}
    </a>
  );
}
