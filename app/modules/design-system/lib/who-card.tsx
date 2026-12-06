import type { AvatarEditing } from "./who-card-avatar.tsx";
import type { NameEditing } from "./who-card-name-edit.tsx";
import type { PresenceShown } from "./avatar-parts.ts";
import type { ReactNode } from "react";
import { WhoCardAvatar } from "./who-card-avatar.tsx";
import { WhoCardLines } from "./who-card-lines.tsx";
import { WhoCardNameEdit } from "./who-card-name-edit.tsx";

interface WhoCardParts {
  readonly name: string;
  readonly agent: boolean;
  readonly presence: PresenceShown | null;
  readonly title: string;
  readonly handle: string | null;
  readonly detail: string;
  readonly tags: readonly string[];
  readonly avatarEdit?: AvatarEditing | null;
  readonly nameEdit?: NameEditing | null;
  readonly children?: ReactNode;
}

export function WhoCard(parts: WhoCardParts): ReactNode {
  return (
    <div className="flex items-center gap-[12px] rounded-[14px] border bg-raised p-[12px]" data-look="who-card">
      <WhoCardAvatar agent={parts.agent} edit={parts.avatarEdit ?? null} name={parts.name} presence={parts.presence} />
      <span className="group/edit flex min-w-0 flex-1 items-start gap-[4px]">
        <WhoCardLines detail={parts.detail} handle={parts.handle} tags={parts.tags} title={parts.title} />
        <WhoCardNameEdit edit={parts.nameEdit ?? null} />
      </span>
      {parts.children}
    </div>
  );
}
