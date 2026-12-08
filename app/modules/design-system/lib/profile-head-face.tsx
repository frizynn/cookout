import { AvatarEdit } from "./avatar-edit.tsx";
import type { AvatarEditing } from "./who-card-avatar.tsx";
import { CharacterImage } from "./character-image.tsx";
import type { ReactNode } from "react";

const FRAME = "size-[48px] shrink-0 rounded-[12px] object-cover outline outline-1 -outline-offset-1 outline-white/10";

interface ProfileHeadFaceParts {
  readonly face: string;
  readonly edit: AvatarEditing | null;
}

export function ProfileHeadFace(parts: ProfileHeadFaceParts): ReactNode {
  const { edit } = parts;
  if (edit === null) {
    return <CharacterImage agent frame={FRAME} seed={parts.face} testId="character" />;
  }
  const handleEdit = edit.onEdit;
  return (
    <AvatarEdit label={edit.label} onEdit={handleEdit}>
      <CharacterImage agent frame={FRAME} seed={parts.face} testId="character" />
    </AvatarEdit>
  );
}
