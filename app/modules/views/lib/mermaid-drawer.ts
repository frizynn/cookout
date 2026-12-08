import type { MermaidConfig } from "mermaid";

interface DrawRequest {
  readonly text: string;
  readonly dark: boolean;
}

const PREFIX = "cookout-mermaid-";
const SVG_TYPE = "data:image/svg+xml;charset=utf-8,";
const NEXT = 1;

let drawn = 0;

function configOf(dark: boolean): MermaidConfig {
  const config: MermaidConfig = {
    htmlLabels: false,
    securityLevel: "strict",
    startOnLoad: false,
    suppressErrorRendering: true,
    theme: "default",
  };
  if (dark) {
    return { ...config, theme: "dark" };
  }
  return config;
}

function nextDrawing(): string {
  drawn += NEXT;
  return `${PREFIX}${String(drawn)}`;
}

function removeLeftover(drawing: string): void {
  for (const leftover of document.querySelectorAll(`#${drawing}, #d${drawing}`)) {
    leftover.remove();
  }
}

async function drawnSvg(request: DrawRequest): Promise<string | null> {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize(configOf(request.dark));
  const valid = await mermaid.parse(request.text, { suppressErrors: true });
  if (valid === false) {
    return null;
  }
  const drawing = nextDrawing();
  try {
    const { svg } = await mermaid.render(drawing, request.text);
    return `${SVG_TYPE}${encodeURIComponent(svg)}`;
  } finally {
    removeLeftover(drawing);
  }
}

export { drawnSvg, type DrawRequest };
