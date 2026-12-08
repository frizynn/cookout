import { useEffect, useState } from "react";

type Drawing =
  | { readonly state: "drawing" }
  | { readonly state: "drawn"; readonly src: string }
  | { readonly state: "failed" };

interface Drawn {
  readonly text: string;
  readonly dark: boolean;
  readonly drawing: Drawing;
}

const DRAWING: Drawing = { state: "drawing" };
const FAILED: Drawing = { state: "failed" };
const LIGHT = "light";
const DARK = "dark";

let queue = Promise.resolve();

function isDark(): boolean {
  const chosen = document.documentElement.dataset["theme"] ?? "";
  if (chosen === LIGHT) {
    return false;
  }
  if (chosen === DARK) {
    return true;
  }
  if (typeof globalThis.matchMedia !== "function") {
    return true;
  }
  return !globalThis.matchMedia("(prefers-color-scheme: light)").matches;
}

async function drawAfter(
  previous: Promise<void>,
  wanted: Omit<Drawn, "drawing">,
  show: (drawn: Drawn) => void,
): Promise<void> {
  await previous;
  try {
    const { drawnSvg } = await import("./mermaid-drawer.ts");
    const src = await drawnSvg(wanted);
    if (src === null) {
      show({ ...wanted, drawing: FAILED });
      return;
    }
    show({ ...wanted, drawing: { src, state: "drawn" } });
  } catch {
    show({ ...wanted, drawing: FAILED });
  }
}

function useMermaid(text: string): Drawing {
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const dark = isDark();
  useEffect(() => {
    queue = drawAfter(queue, { dark, text }, setDrawn);
  }, [dark, text]);
  if (drawn === null || drawn.text !== text || drawn.dark !== dark) {
    return DRAWING;
  }
  return drawn.drawing;
}

export { useMermaid };
