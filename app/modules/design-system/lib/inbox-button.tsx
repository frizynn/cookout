import type { InboxButtonParts } from "./inbox-parts.ts";
import { InboxIcon } from "./inbox-icon.tsx";
import { Pill } from "./pill.tsx";
import type { ReactNode } from "react";

const TEXT = { forYou: "for you", inbox: "Inbox", unread: "unread" } as const;
const NONE = 0;
const SHAPE =
  "relative grid h-8 w-8 shrink-0 place-items-center rounded-[9px] border border-border transition-colors max-md:h-10 max-md:w-10";

function lookOf(current: boolean): string {
  if (current) {
    return `${SHAPE} bg-accent text-foreground`;
  }
  return `${SHAPE} text-muted-foreground hover:bg-hover hover:text-foreground`;
}

function currentOf(current: boolean): "page" | false {
  if (current) {
    return "page";
  }
  return false;
}

function labelOf(parts: InboxButtonParts): string {
  const words: string[] = [TEXT.inbox];
  if (parts.unread > NONE) {
    words.push(`${String(parts.unread)} ${TEXT.unread}`);
  }
  if (parts.forYou > NONE) {
    words.push(`${String(parts.forYou)} ${TEXT.forYou}`);
  }
  return words.join(", ");
}

export function InboxButton(parts: InboxButtonParts): ReactNode {
  const handleFollow = parts.onFollow;
  const label = labelOf(parts);
  return (
    <a
      aria-current={currentOf(parts.current)}
      aria-label={label}
      className={lookOf(parts.current)}
      href={parts.href}
      onClick={handleFollow}
      title={label}
    >
      <InboxIcon />
      {parts.unread > NONE && (
        <Pill count={parts.unread} label={`${String(parts.unread)} ${TEXT.unread}`} tone="unseen" />
      )}
      {parts.forYou > NONE && (
        <span className="absolute -top-[7px] -right-[7px] flex">
          <Pill count={parts.forYou} label={`${String(parts.forYou)} ${TEXT.forYou}`} tone="loud" />
        </span>
      )}
    </a>
  );
}
