import type { ReactNode } from "react";

interface PaneTab {
  readonly label: string;
  readonly href: string;
  readonly current: boolean;
}

interface PaneTabLinksParts {
  readonly label: string;
  readonly tabs: readonly PaneTab[];
}

function lookOf(current: boolean): string {
  const shape = "rounded-[7px] px-[10px] py-[4px] text-[12.5px] leading-[1.4] whitespace-nowrap";
  if (current) {
    return `${shape} bg-background font-medium text-foreground shadow-sm`;
  }
  return `${shape} text-muted-foreground hover:text-foreground`;
}

function currentOf(current: boolean): "page" | false {
  if (current) {
    return "page";
  }
  return false;
}

const NEAREST = { block: "nearest", inline: "nearest" } as const;

function revealCurrent(link: unknown): void {
  if (link instanceof HTMLElement && link.getAttribute("aria-current") === "page") {
    link.scrollIntoView(NEAREST);
  }
}

export function PaneTabLinks(parts: PaneTabLinksParts): ReactNode {
  return (
    <nav aria-label={parts.label} className="flex shrink-0 items-center gap-[2px] rounded-[9px] bg-tint p-[3px]">
      {parts.tabs.map((tab) => (
        <a
          aria-current={currentOf(tab.current)}
          className={lookOf(tab.current)}
          href={tab.href}
          key={tab.href}
          ref={revealCurrent}
        >
          {tab.label}
        </a>
      ))}
    </nav>
  );
}
