import { Avatar } from "./avatar.tsx";
import type { IdentityLinkParts } from "./parts.ts";
import type { ReactNode } from "react";
import { presenceNameOf } from "./presence-name.ts";

function currentOf(active: boolean): "page" | false {
  if (active) {
    return "page";
  }
  return false;
}

export function IdentityLink(parts: IdentityLinkParts): ReactNode {
  const { displayName, name } = parts;
  return (
    <a
      aria-current={currentOf(parts.active)}
      aria-label={presenceNameOf({ name: displayName ?? name, presence: parts.presence })}
      className="-mx-[6px] mr-[6px] flex min-w-0 flex-1 items-center gap-[10px] rounded-[8px] px-[6px] py-[2px] hover:bg-hover"
      href={parts.href}
    >
      <Avatar agent={parts.agent} name={name} presence={parts.presence} size="row" />
      <span className="truncate text-[14px] leading-[1.4]">{displayName ?? name}</span>
    </a>
  );
}
