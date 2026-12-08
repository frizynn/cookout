import { PaneHeaderNote } from "./pane-header-note.tsx";
import type { PaneHeaderParts } from "./parts.ts";
import type { ReactNode } from "react";

const HEADER_BUTTONS = [
  "max-md:[&_button]:min-h-9 max-md:[&_button]:rounded-full max-md:[&_button]:border-transparent",
  "max-md:[&_button:not([aria-pressed=true])]:bg-muted max-md:[&_button]:px-3.5 max-md:[&_button]:text-sm max-md:[&_button]:text-foreground",
].join(" ");

function fontOf(sans: boolean): string {
  if (sans) {
    return "";
  }
  return "font-mono ";
}

interface BriefPaneHeaderParts extends PaneHeaderParts {
  readonly brief?: string | null;
}

export function PaneHeader(parts: BriefPaneHeaderParts): ReactNode {
  return (
    <header className="@container flex h-14 shrink-0 items-center gap-3 border-b px-[18px] max-md:pr-14 max-md:pl-12">
      <div className="flex min-w-0 shrink items-baseline gap-3 max-md:flex-col max-md:gap-0">
        <h1
          className={`${fontOf(parts.sans === true)}max-w-full truncate rounded-sm text-[15px] font-semibold`}
          tabIndex={-1}
        >
          {parts.title}
        </h1>
        <PaneHeaderNote brief={parts.brief ?? null} note={parts.note ?? null} />
      </div>
      {parts.description !== null && parts.description !== "" && (
        <p className="min-w-0 grow basis-0 truncate border-l pl-3 text-xs text-muted-foreground max-md:hidden md:@max-2xl:hidden">
          {parts.description}
        </p>
      )}
      <div className={`ml-auto flex shrink-0 items-center gap-2 ${HEADER_BUTTONS}`}>{parts.children}</div>
    </header>
  );
}
