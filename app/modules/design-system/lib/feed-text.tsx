import type { ReactNode } from "react";

interface FeedTextParts {
  readonly children: ReactNode;
  readonly unread: boolean;
}

function colourOf(unread: boolean): string {
  if (unread) {
    return "text-foreground";
  }
  return "text-muted-foreground";
}

export function FeedText(parts: FeedTextParts): ReactNode {
  return (
    <span className={`mt-0.5 line-clamp-2 text-sm leading-snug whitespace-pre-wrap ${colourOf(parts.unread)}`}>
      {parts.children}
    </span>
  );
}
