import { MarkdownCode } from "./markdown-code.tsx";
import { MarkdownImage } from "./markdown-image.tsx";
import { MarkdownLink } from "./markdown-link.tsx";
import { MarkdownMention } from "./markdown-mention.tsx";
import { MarkdownQuote } from "./markdown-quote.tsx";

const LINK = "a";

const MESSAGE_COMPONENTS = {
  [LINK]: MarkdownLink,
  cite: MarkdownQuote,
  code: MarkdownCode,
  h1: "strong",
  h2: "strong",
  h3: "strong",
  h4: "strong",
  h5: "strong",
  h6: "strong",
  span: MarkdownMention,
} as const;

const SESSION_COMPONENTS = { ...MESSAGE_COMPONENTS, img: MarkdownImage } as const;

export { MESSAGE_COMPONENTS, SESSION_COMPONENTS };
