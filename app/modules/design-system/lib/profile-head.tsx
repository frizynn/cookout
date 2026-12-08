import { CharacterImage } from "./character-image.tsx";
import { ProfileName } from "./profile-name.tsx";
import type { ReactNode } from "react";

interface ProfileHeadParts {
  readonly face: string;
  readonly name: string;
  readonly note: string;
  readonly children: ReactNode;
}

export function ProfileHead(parts: ProfileHeadParts): ReactNode {
  return (
    <div className="flex flex-col gap-[14px] pt-[8px] pb-[4px]">
      <div className="flex items-center gap-[12px]">
        <CharacterImage
          agent
          frame="size-[48px] shrink-0 rounded-[12px] object-cover outline outline-1 -outline-offset-1 outline-white/10"
          seed={parts.face}
          testId="character"
        />
        <ProfileName name={parts.name} note={parts.note} />
      </div>
      <div className="flex flex-wrap items-center gap-[8px]">{parts.children}</div>
    </div>
  );
}
