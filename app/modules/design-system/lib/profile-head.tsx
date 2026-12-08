import type { AvatarEditing } from "./who-card-avatar.tsx";
import type { InlineEditing } from "./inline-edit-parts.ts";
import type { NameEditing } from "./who-card-name-edit.tsx";
import { ProfileHeadFace } from "./profile-head-face.tsx";
import { ProfileName } from "./profile-name.tsx";
import type { ReactNode } from "react";

interface ProfileHeadParts {
  readonly face: string;
  readonly name: string;
  readonly note: string;
  readonly avatarEdit?: AvatarEditing | null;
  readonly nameEdit?: NameEditing | null;
  readonly nameField?: InlineEditing | null;
  readonly children: ReactNode;
}

export function ProfileHead(parts: ProfileHeadParts): ReactNode {
  return (
    <div className="flex flex-col gap-[14px] pt-[8px] pb-[4px]">
      <div className="flex items-center gap-[12px]">
        <ProfileHeadFace edit={parts.avatarEdit ?? null} face={parts.face} />
        <ProfileName
          edit={parts.nameEdit ?? null}
          field={parts.nameField ?? null}
          name={parts.name}
          note={parts.note}
        />
      </div>
      <div className="flex flex-wrap items-center gap-[8px]">{parts.children}</div>
    </div>
  );
}
