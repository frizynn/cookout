import { PlusIcon } from "./plus-icon.tsx";
import type { ReactNode } from "react";

interface HeadingLinkParts {
  readonly label: string;
  readonly href: string;
}

export function HeadingLink(parts: HeadingLinkParts): ReactNode {
  return (
    <a
      aria-label={parts.label}
      className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-hover hover:text-foreground"
      href={parts.href}
      title={parts.label}
    >
      <PlusIcon />
    </a>
  );
}
