import { Avatar } from "./avatar.tsx";
import type { PresenceShown } from "./avatar-parts.ts";
import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";
import { presenceNameOf } from "./presence-name.ts";

interface NavIdentityLinkParts {
  readonly name: string;
  readonly shown: string;
  readonly detail: string;
  readonly href: string;
  readonly presence: PresenceShown | null;
}

export function NavIdentityLink(parts: NavIdentityLinkParts): ReactNode {
  return (
    <li className="flex">
      <a
        aria-label={presenceNameOf({ name: parts.shown, presence: parts.presence })}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-muted-foreground hover:bg-hover hover:text-foreground max-md:min-h-12"
        href={parts.href}
      >
        <Avatar agent name={parts.name} presence={parts.presence} size="row" />
        <TwoLines detail={parts.detail} title={parts.shown} />
      </a>
    </li>
  );
}
