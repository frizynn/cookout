const DRAWN = /[\u2500-\u259F\u25B2-\u25C4\u2190-\u21FF]|^\s*[+|].*[-=|+]\s*$/mu;
const DRAWN_LINES = 2;
const NOWHERE = -1;

interface Point {
  readonly offset?: number;
}

interface DrawnPosition {
  readonly start: Point;
  readonly end: Point;
}

const NO_POSITION: DrawnPosition = { end: {}, start: {} };

interface DrawnNode {
  readonly type: string;
  readonly value?: string;
  readonly lang?: string | null;
  readonly position?: DrawnPosition;
  readonly children?: readonly DrawnNode[];
}

function isDrawing(text: string): boolean {
  return text.split("\n").filter((line) => DRAWN.test(line)).length >= DRAWN_LINES;
}

function offsetOf(point: Point): number {
  return point.offset ?? NOWHERE;
}

function sourceOf(node: DrawnNode, source: string): string {
  const { position = NO_POSITION } = node;
  const from = offsetOf(position.start);
  const to = offsetOf(position.end);
  if (from === NOWHERE || to === NOWHERE) {
    return "";
  }
  return source.slice(from, to);
}

function drawingAsCode(node: DrawnNode, source: string): DrawnNode {
  const text = sourceOf(node, source);
  if (node.type !== "paragraph" || !isDrawing(text)) {
    return node;
  }
  return { lang: null, type: "code", value: text };
}

interface Drawn {
  readonly tree: DrawnNode;
  readonly source: string;
}

function withDrawingsAsCode({ source, tree }: Drawn): DrawnNode {
  const { children = [] } = tree;
  return { ...tree, children: children.map((child) => drawingAsCode(child, source)) };
}

export { type DrawnPosition, isDrawing, withDrawingsAsCode };
