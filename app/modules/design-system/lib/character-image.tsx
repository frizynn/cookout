import type { ReactNode } from "react";
import { characterUri } from "./character.ts";

interface CharacterImageParts {
  readonly seed: string;
  readonly frame: string;
  readonly agent: boolean;
  readonly testId: "avatar" | "character" | "replier-avatar";
}

export function CharacterImage(parts: CharacterImageParts): ReactNode {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={parts.frame}
      data-agent={parts.agent}
      data-character={`agent:${parts.seed}`}
      data-testid={parts.testId}
      decoding="async"
      draggable={false}
      src={characterUri(parts.seed)}
    />
  );
}
