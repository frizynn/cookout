import { Avatar } from "./avatar.tsx";
import type { PresenceShown } from "./avatar-parts.ts";
import type { ReactNode } from "react";
import { WhoCardLines } from "./who-card-lines.tsx";

interface WhoCardParts {
  readonly name: string;
  readonly agent: boolean;
  readonly presence: PresenceShown | null;
  readonly title: string;
  readonly handle: string | null;
  readonly detail: string;
  readonly tags: readonly string[];
  readonly children?: ReactNode;
}

export function WhoCard(parts: WhoCardParts): ReactNode {
  return (
    <div className="flex items-center gap-[12px] rounded-[14px] border bg-raised p-[12px]" data-look="who-card">
      <Avatar agent={parts.agent} name={parts.name} presence={parts.presence} size="card" />
      <WhoCardLines detail={parts.detail} handle={parts.handle} tags={parts.tags} title={parts.title} />
      {parts.children}
    </div>
  );
}
