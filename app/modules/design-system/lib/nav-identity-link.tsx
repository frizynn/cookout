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
  readonly children?: ReactNode;
}

export function NavIdentityLink(parts: NavIdentityLinkParts): ReactNode {
  return (
    <li className="group flex items-center">
      <a
        aria-label={presenceNameOf({ name: parts.shown, presence: parts.presence })}
        className="flex min-h-[36px] min-w-0 flex-1 items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] hover:bg-hover max-md:min-h-12"
        data-look="row"
        href={parts.href}
      >
        <Avatar agent name={parts.name} presence={parts.presence} size="row" />
        <TwoLines detail={parts.detail} title={parts.shown} />
      </a>
      {"children" in parts && (
        <span className="flex shrink-0 items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100">
          {parts.children}
        </span>
      )}
    </li>
  );
}
