import { AgentIcon } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";

const TEXT = { close: "Close the session beside", open: "Open it on its own" } as const;

interface SessionBesideHeadProps {
  readonly title: string;
  readonly note: string;
  readonly href: string;
  readonly onClose: () => void;
}

export function SessionBesideHead(props: SessionBesideHeadProps): ReactNode {
  const handleClose = props.onClose;
  return (
    <header className="flex min-h-[48px] shrink-0 items-center gap-[8px] border-b px-[12px]">
      <a
        className="min-w-0 flex-1 truncate text-[14px] font-semibold hover:underline"
        href={props.href}
        title={TEXT.open}
      >
        {props.title}
      </a>
      <span className="truncate text-[12px] text-muted-foreground">{props.note}</span>
      <button
        aria-label={TEXT.close}
        className="grid h-[32px] w-[32px] place-items-center rounded-[8px] text-muted-foreground hover:bg-hover hover:text-foreground"
        onClick={handleClose}
        type="button"
      >
        <AgentIcon name="close" />
      </button>
    </header>
  );
}
