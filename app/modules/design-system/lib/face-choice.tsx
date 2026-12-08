import { CharacterImage } from "./character-image.tsx";
import { HOVER_ROW } from "./hover-look.ts";
import type { ReactNode } from "react";

interface FaceChoiceParts {
  readonly name: string;
  readonly face: string;
  readonly checked: boolean;
}

export function FaceChoice(parts: FaceChoiceParts): ReactNode {
  return (
    <label
      className={`${HOVER_ROW} flex cursor-pointer flex-col items-center gap-[2px] rounded-[10px] border border-transparent p-[4px] text-[11px] text-faint has-checked:border-foreground has-checked:text-foreground`}
      title={parts.face}
    >
      <input className="sr-only" defaultChecked={parts.checked} name={parts.name} type="radio" value={parts.face} />
      <CharacterImage
        agent
        frame="h-[40px] w-[40px] rounded-[10px] object-cover"
        seed={parts.face}
        testId="character"
      />
      <span className="max-w-[56px] truncate">{parts.face}</span>
    </label>
  );
}
