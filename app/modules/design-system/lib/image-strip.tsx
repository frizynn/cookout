import type { ReactNode } from "react";

interface ImageStripParts {
  readonly children: ReactNode;
}

export function ImageStrip(parts: ImageStripParts): ReactNode {
  return <div className="mt-[6px] flex flex-wrap gap-[8px]">{parts.children}</div>;
}
