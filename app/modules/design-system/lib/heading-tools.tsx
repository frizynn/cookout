import type { ReactNode } from "react";

interface HeadingToolsParts {
  readonly children: ReactNode;
}

export function HeadingTools(parts: HeadingToolsParts): ReactNode {
  return <span className="flex items-center gap-[6px]">{parts.children}</span>;
}
