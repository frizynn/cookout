import { botttsNeutral } from "@dicebear/collection";
import { createAvatar } from "@dicebear/core";

const drawn = new Map<string, string>();

function characterUri(seed: string): string {
  const known = drawn.get(seed) ?? null;
  if (known !== null) {
    return known;
  }
  const uri = createAvatar(botttsNeutral, { seed }).toDataUri();
  drawn.set(seed, uri);
  return uri;
}

export { characterUri };
