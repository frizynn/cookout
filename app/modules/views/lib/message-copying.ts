import type { Announce } from "./announcer.ts";
import type { Message } from "../../sdk/index.ts";
import { createCopier } from "./copying.ts";
import { messageHrefOf } from "./message-href.ts";

const TEXT = { copied: "Link copied", copiedText: "Text copied" } as const;

function linkOf(message: Message): string {
  return new URL(messageHrefOf(message), globalThis.location.href).href;
}

interface CopyingLink {
  readonly announce: Announce;
  readonly link: () => string;
}

function copyingLink({ announce, link }: CopyingLink): () => void {
  const copy = createCopier();
  return () => {
    copy(link());
    announce(TEXT.copied);
  };
}

interface CopyingMessage {
  readonly announce: Announce;
  readonly message: Message;
}

function copyLinkOf({ announce, message }: CopyingMessage): () => void {
  return copyingLink({ announce, link: () => linkOf(message) });
}

function copyTextOf({ announce, message }: CopyingMessage): () => void {
  const copy = createCopier();
  return () => {
    copy(message.text);
    announce(TEXT.copiedText);
  };
}

export { copyingLink, copyLinkOf, copyTextOf };
