import type { Character } from "./character-styles.ts";
import { CharacterOption } from "./character-option.tsx";
import type { ReactNode } from "react";
import { useId } from "react";

interface CharacterGridParts {
  readonly characters: readonly Character[];
  readonly picked: string | null;
  readonly onPick: (character: Character) => void;
}

export function CharacterGrid(parts: CharacterGridParts): ReactNode {
  const group = useId();
  const handlePick = parts.onPick;
  return (
    <div
      aria-label="Character"
      className="grid grid-cols-6 gap-2.5 p-1 max-md:grid-cols-4 max-md:gap-3"
      role="radiogroup"
    >
      {parts.characters.map((character, index) => (
        <CharacterOption
          character={character}
          group={group}
          index={index}
          key={character.seed}
          onPick={handlePick}
          picked={parts.picked === character.seed}
        />
      ))}
    </div>
  );
}
