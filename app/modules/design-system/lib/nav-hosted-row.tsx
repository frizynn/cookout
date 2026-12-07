import { CharacterImage } from "./character-image.tsx";
import type { ReactNode } from "react";
import { StatusPill } from "./status-pill.tsx";
import { TwoLines } from "./two-lines.tsx";

interface NavHostedRowParts {
  readonly shown: string;
  readonly detail: string;
  readonly face: string;
  readonly href: string;
  readonly current: boolean;
  readonly state: string | null;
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

export function NavHostedRow(parts: NavHostedRowParts): ReactNode {
  return (
    <li className="flex">
      <a
        aria-current={currentOf(parts.current)}
        aria-label={parts.shown}
        className={lookOf(parts.current)}
        data-look="row"
        href={parts.href}
      >
        <CharacterImage
          agent
          frame="h-[28px] w-[28px] shrink-0 rounded-[8px] object-cover"
          seed={parts.face}
          testId="character"
        />
        <TwoLines detail={parts.detail} title={parts.shown} />
        {parts.state !== null && <StatusPill label={parts.state} tone="gray" />}
      </a>
    </li>
  );
}
