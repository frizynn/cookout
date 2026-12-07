import type { ReactNode } from "react";
import { hrefOf } from "../../paths/index.ts";

const TEXT = { done: "Done", label: "Inbox views", open: "Open" } as const;
const OPEN_HREF = hrefOf({ name: "inbox", selected: null });
const DONE_HREF = hrefOf({ name: "inbox-done" });
const TAB =
  "flex h-[30px] items-center gap-[6px] rounded-[8px] px-[12px] text-[13px] transition-colors max-md:h-9 max-md:flex-1 max-md:justify-center";
const CURRENT = `${TAB} bg-background font-semibold text-foreground shadow-[0_0_0_1px_var(--color-edge),0_1px_2px_oklch(0_0_0/0.06)]`;
const OTHER = `${TAB} text-muted-foreground hover:text-foreground`;

interface InboxTabsProps {
  readonly done: boolean;
  readonly count: number | null;
}

function lookOf(current: boolean): string {
  if (current) {
    return CURRENT;
  }
  return OTHER;
}

function pageOf(current: boolean): "page" | false {
  if (current) {
    return "page";
  }
  return false;
}

export function InboxTabs(props: InboxTabsProps): ReactNode {
  const { count, done } = props;
  return (
    <nav aria-label={TEXT.label} className="flex items-center gap-[2px] rounded-[10px] bg-hover p-[3px] max-md:flex-1">
      <a aria-current={pageOf(!done)} className={lookOf(!done)} href={OPEN_HREF}>
        {TEXT.open}
        {count !== null && <span className="tabular-nums text-muted-foreground">{String(count)}</span>}
      </a>
      <a aria-current={pageOf(done)} className={lookOf(done)} href={DONE_HREF}>
        {TEXT.done}
      </a>
    </nav>
  );
}
