import type { Parts } from "./parts.ts";
import type { ReactNode } from "react";

export function Toolbar(parts: Parts): ReactNode {
  return <div className="flex shrink-0 flex-wrap items-stretch gap-2 border-b px-5 py-3">{parts.children}</div>;
}
