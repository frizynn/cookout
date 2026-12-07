import type { Character } from "./character-styles.ts";
import type { ReactNode } from "react";
import { styledCharacterUri } from "./character-styles.ts";
import { useCallback } from "react";

const COUNTED_FROM = 1;

interface CharacterOptionParts {
  readonly character: Character;
  readonly index: number;
  readonly group: string;
  readonly picked: boolean;
  readonly onPick: (character: Character) => void;
}

function ringOf(picked: boolean): string {
  if (picked) {
    return "ring-2 ring-foreground ring-offset-2 ring-offset-background";
  }
  return "ring-1 ring-border hover:ring-muted-foreground";
}

export function CharacterOption(parts: CharacterOptionParts): ReactNode {
  const { character, onPick } = parts;
  const handleChange = useCallback(() => {
    onPick(character);
  }, [character, onPick]);
  return (
    <label
      className={`relative block aspect-square cursor-pointer overflow-hidden rounded-[28%] transition-[box-shadow,scale] duration-150 active:scale-95 has-focus-visible:ring-2 has-focus-visible:ring-muted-foreground ${ringOf(parts.picked)}`}
    >
      <input
        aria-label={`Character ${String(parts.index + COUNTED_FROM)}`}
        checked={parts.picked}
        className="sr-only"
        name={parts.group}
        onChange={handleChange}
        type="radio"
        value={character.seed}
      />
      <img
        alt=""
        className="h-full w-full"
        data-testid="character"
        draggable={false}
        src={styledCharacterUri(character)}
      />
    </label>
  );
}
