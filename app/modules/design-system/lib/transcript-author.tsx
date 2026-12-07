import { CharacterImage } from "./character-image.tsx";
import type { ReactNode } from "react";

interface TranscriptAuthorParts {
  readonly by: { readonly face: string; readonly first: boolean };
}

export function TranscriptAuthor(parts: TranscriptAuthorParts): ReactNode {
  if (!parts.by.first) {
    return <span aria-hidden="true" className="w-[26px] shrink-0" />;
  }
  return (
    <CharacterImage
      agent
      frame="mt-[2px] h-[26px] w-[26px] shrink-0 rounded-[7px] object-cover"
      seed={parts.by.face}
      testId="replier-avatar"
    />
  );
}
