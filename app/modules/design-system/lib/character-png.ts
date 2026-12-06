import type { Character } from "./character-styles.ts";
import { avatarLimits } from "../../avatars/index.ts";
import { styledCharacterUri } from "./character-styles.ts";

const ORIGIN = 0;

async function characterPng(character: Character): Promise<Blob> {
  const image = new Image();
  image.src = styledCharacterUri(character);
  await image.decode();
  const canvas = new OffscreenCanvas(avatarLimits.side, avatarLimits.side);
  const context = canvas.getContext("2d");
  if (context === null) {
    throw new Error("The browser couldn't draw the character.");
  }
  context.drawImage(image, ORIGIN, ORIGIN, avatarLimits.side, avatarLimits.side);
  return canvas.convertToBlob({ type: "image/png" });
}

export { characterPng };
