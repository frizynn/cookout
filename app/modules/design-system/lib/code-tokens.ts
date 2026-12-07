type CodeTone = "comment" | "keyword" | "number" | "plain" | "string";

interface CodeToken {
  readonly at: number;
  readonly text: string;
  readonly tone: CodeTone;
}

interface CodeLine {
  readonly number: number;
  readonly tokens: readonly CodeToken[];
}

const KEYWORDS = new Set([
  "as",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "def",
  "default",
  "elif",
  "else",
  "except",
  "export",
  "extends",
  "false",
  "False",
  "finally",
  "fn",
  "for",
  "from",
  "func",
  "function",
  "if",
  "import",
  "in",
  "interface",
  "let",
  "new",
  "None",
  "null",
  "pub",
  "return",
  "self",
  "struct",
  "switch",
  "this",
  "throw",
  "true",
  "True",
  "try",
  "type",
  "use",
  "var",
  "while",
  "with",
  "yield",
]);

const TOKEN =
  /(?<comment>\/\/.*|#(?![!{[]).*|--\s.*)|(?<string>"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(?<number>\b\d[\d_.]*\b)|(?<word>[A-Za-z_]\w*)/gu;

const MAX_LINES = 5000;
const START = 0;
const FIRST = 1;

const MARKED: readonly CodeTone[] = ["comment", "string", "number"];

function toneOf(groups: Readonly<Record<string, string | undefined>>): CodeTone {
  for (const tone of MARKED) {
    if (typeof groups[tone] === "string") {
      return tone;
    }
  }
  if (KEYWORDS.has(groups["word"] ?? "")) {
    return "keyword";
  }
  return "plain";
}

function plainBefore(line: string, from: number, to: number): readonly CodeToken[] {
  if (to > from) {
    return [{ at: from, text: line.slice(from, to), tone: "plain" }];
  }
  return [];
}

function tokensOf(line: string): readonly CodeToken[] {
  const tokens: CodeToken[] = [];
  let at = START;
  for (const found of line.matchAll(TOKEN)) {
    const [text] = found;
    tokens.push(...plainBefore(line, at, found.index), { at: found.index, text, tone: toneOf(found.groups ?? {}) });
    at = found.index + text.length;
  }
  tokens.push(...plainBefore(line, at, line.length));
  return tokens;
}

function codeTokens(text: string): readonly CodeLine[] {
  return text
    .split("\n")
    .slice(START, MAX_LINES)
    .map((line, index) => ({ number: index + FIRST, tokens: tokensOf(line) }));
}

export { type CodeLine, type CodeTone, codeTokens };
