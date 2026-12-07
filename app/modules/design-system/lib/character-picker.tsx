import { characterStyles, charactersOf } from "./character-styles.ts";
import { startTransition, useCallback, useMemo, useState } from "react";
import type { Character } from "./character-styles.ts";
import { CharacterGrid } from "./character-grid.tsx";
import { CharacterUpload } from "./character-upload.tsx";
import { ChoiceGroup } from "./choice-group.tsx";
import type { ReactNode } from "react";
import { characterPng } from "./character-png.ts";

interface CharacterPickerParts {
  readonly seed: string;
  readonly accept: readonly string[];
  readonly onImage: (image: Blob) => void;
  readonly children?: ReactNode;
}

const FIRST_ROUND = 0;
const NEXT = 1;
const LABEL = "Style";

export function CharacterPicker(parts: CharacterPickerParts): ReactNode {
  const { onImage, seed } = parts;
  const [look, setLook] = useState("neutral");
  const [round, setRound] = useState(FIRST_ROUND);
  const [picked, setPicked] = useState<string | null>(null);
  const characters = useMemo(() => charactersOf({ round, seed, style: look }), [look, round, seed]);
  const handleChooseLook = useCallback((next: string) => {
    setLook(next);
    setPicked(null);
  }, []);
  const handleShuffle = useCallback(() => {
    setRound((before) => before + NEXT);
    setPicked(null);
  }, []);
  const handlePick = useCallback(
    (character: Character) => {
      setPicked(character.seed);
      startTransition(async () => {
        onImage(await characterPng(character));
      });
    },
    [onImage],
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ChoiceGroup choices={characterStyles} label={LABEL} onChoose={handleChooseLook} value={look} />
      <CharacterGrid characters={characters} onPick={handlePick} picked={picked} />
      {parts.children}
      <CharacterUpload accept={parts.accept} onFile={onImage} onShuffle={handleShuffle} />
    </div>
  );
}
