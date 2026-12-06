import type { AvatarEditing, NameEditing } from "../../design-system/layout.tsx";
import { AVATAR_TYPES } from "./avatar-accepted.ts";
import type { AvatarChoice } from "../../composer/index.ts";
import type { InPlace } from "./use-in-place.ts";

const TEXT = { avatar: "Change avatar", editName: "Edit display name" } as const;

interface AvatarEditable {
  readonly editable: boolean;
  readonly choice: AvatarChoice;
}

interface NameEditable {
  readonly editable: boolean;
  readonly name: InPlace;
}

function avatarEditOf({ choice, editable }: AvatarEditable): AvatarEditing | null {
  if (!editable) {
    return null;
  }
  return { accept: AVATAR_TYPES, label: TEXT.avatar, onFile: choice.choose };
}

function nameEditOf({ editable, name }: NameEditable): NameEditing | null {
  if (!editable || name.open) {
    return null;
  }
  return { label: TEXT.editName, onEdit: name.onOpen };
}

export { avatarEditOf, nameEditOf };
