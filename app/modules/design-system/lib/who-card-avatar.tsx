import { Avatar } from "./avatar.tsx";
import { AvatarEdit } from "./avatar-edit.tsx";
import type { PresenceShown } from "./avatar-parts.ts";
import type { ReactNode } from "react";

interface AvatarEditing {
  readonly label: string;
  readonly accept: readonly string[];
  readonly onFile: (file: File) => void;
}

interface WhoCardAvatarParts {
  readonly name: string;
  readonly agent: boolean;
  readonly presence: PresenceShown | null;
  readonly edit: AvatarEditing | null;
}

export function WhoCardAvatar(parts: WhoCardAvatarParts): ReactNode {
  const { edit } = parts;
  if (edit === null) {
    return <Avatar agent={parts.agent} name={parts.name} presence={parts.presence} size="card" />;
  }
  const handleFile = edit.onFile;
  return (
    <AvatarEdit accept={edit.accept} label={edit.label} onFile={handleFile}>
      <Avatar agent={parts.agent} name={parts.name} presence={parts.presence} size="card" />
    </AvatarEdit>
  );
}

export type { AvatarEditing };
