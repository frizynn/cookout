import type { BrowserStorage } from "../../browser-storage/index.ts";

interface Widths {
  readonly key: string;
  readonly max: number;
  readonly min: number;
  readonly start: number;
}

function withinBounds(widths: Widths, width: number): number {
  return Math.min(widths.max, Math.max(widths.min, Math.round(width)));
}

interface Stored {
  readonly storage: BrowserStorage;
  readonly widths: Widths;
}

function storedWidth({ storage, widths }: Stored): number {
  const stored = Number(storage.getItem(widths.key) ?? Number.NaN);
  if (Number.isFinite(stored)) {
    return withinBounds(widths, stored);
  }
  return widths.start;
}

interface Resizing {
  readonly storage: BrowserStorage;
  readonly widths: Widths;
  readonly current: () => number;
  readonly publish: (width: number) => void;
}

function resizer({ current, publish, storage, widths }: Resizing): (width: number) => void {
  return (width) => {
    const kept = withinBounds(widths, width);
    if (kept !== current()) {
      storage.setItem(widths.key, String(kept));
      publish(kept);
    }
  };
}

export { resizer, storedWidth, type Widths };
