import type { AvatarEditing, NameEditing } from "../../design-system/layout.tsx";
import type { InPlace } from "./use-in-place.ts";

const TEXT = { avatar: "Change avatar", editName: "Edit display name" } as const;

interface AvatarEditable {
  readonly editable: boolean;
  readonly onOpen: () => void;
}

interface NameEditable {
  readonly editable: boolean;
  readonly name: InPlace;
}

function avatarEditOf({ editable, onOpen }: AvatarEditable): AvatarEditing | null {
  if (!editable) {
    return null;
  }
  return { label: TEXT.avatar, onEdit: onOpen };
}

function nameEditOf({ editable, name }: NameEditable): NameEditing | null {
  if (!editable || name.open) {
    return null;
  }
  return { label: TEXT.editName, onEdit: name.onOpen };
}

export { avatarEditOf, nameEditOf };
