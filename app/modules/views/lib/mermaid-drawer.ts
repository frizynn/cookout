import type { MermaidConfig } from "mermaid";

interface DrawRequest {
  readonly text: string;
  readonly dark: boolean;
}

const PREFIX = "cookout-mermaid-";
const SVG_TYPE = "data:image/svg+xml;charset=utf-8,";
const NEXT = 1;
const FULL_WIDTH = /width="100%"/u;
const DRAWN_WIDTH = /max-width:\s*(?<width>[\d.]+)px/u;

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

function sizedSvg(svg: string): string {
  const found = DRAWN_WIDTH.exec(svg);
  if (found === null) {
    return svg;
  }
  const { width = "" } = found.groups ?? {};
  return svg.replace(FULL_WIDTH, `width="${width}"`);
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
    return `${SVG_TYPE}${encodeURIComponent(sizedSvg(svg))}`;
  } finally {
    removeLeftover(drawing);
  }
}

export { drawnSvg, type DrawRequest };
