import { bottts, botttsNeutral, lorelei, notionists, pixelArt, thumbs } from "@dicebear/collection";
import { createAvatar } from "@dicebear/core";

const SOFT = ["dbeafe", "e0e7ff", "fce7f3", "fef3c7", "dcfce7", "ccfbf1", "ede9fe", "ffedd5"];

const STYLES = {
  blob: { label: "Blob", make: (seed: string) => createAvatar(thumbs, { seed }) },
  face: { label: "Face", make: (seed: string) => createAvatar(lorelei, { backgroundColor: SOFT, seed }) },
  neutral: { label: "Neutral", make: (seed: string) => createAvatar(botttsNeutral, { seed }) },
  pixel: { label: "Pixel", make: (seed: string) => createAvatar(pixelArt, { backgroundColor: SOFT, seed }) },
  robot: { label: "Robot", make: (seed: string) => createAvatar(bottts, { backgroundColor: SOFT, seed }) },
  sketch: { label: "Sketch", make: (seed: string) => createAvatar(notionists, { backgroundColor: SOFT, seed }) },
} as const;

type CharacterStyle = keyof typeof STYLES;

interface Character {
  readonly style: CharacterStyle;
  readonly seed: string;
}

interface CharacterRound {
  readonly seed: string;
  readonly style: string;
  readonly round: number;
}

const ORDER: readonly CharacterStyle[] = ["neutral", "robot", "pixel", "blob", "sketch", "face"];
const SHOWN = 12;
const drawn = new Map<string, string>();

const characterStyles = ORDER.map((value) => ({ label: STYLES[value].label, value }));

function isCharacterStyle(value: string): value is CharacterStyle {
  return Object.hasOwn(STYLES, value);
}

function styleOf(style: string): CharacterStyle {
  if (isCharacterStyle(style)) {
    return style;
  }
  return "neutral";
}

function styledCharacterUri(character: Character): string {
  const key = `${character.style}:${character.seed}`;
  const known = drawn.get(key) ?? null;
  if (known !== null) {
    return known;
  }
  const uri = STYLES[character.style].make(character.seed).toDataUri();
  drawn.set(key, uri);
  return uri;
}

function charactersOf(round: CharacterRound): readonly Character[] {
  const style = styleOf(round.style);
  return Array.from({ length: SHOWN }, (_slot, index) => ({
    seed: `${round.seed}-${String(round.round * SHOWN + index)}`,
    style,
  }));
}

export { type Character, type CharacterRound, characterStyles, charactersOf, styledCharacterUri };
