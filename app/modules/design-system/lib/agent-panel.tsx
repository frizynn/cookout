import type { ReactNode } from "react";

interface AgentPanelParts {
  readonly label: string;
  readonly wide: boolean;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

function lookOf(wide: boolean): string {
  const shape =
    "flex min-h-0 shrink-0 flex-col overflow-hidden bg-background transition-[width] md:max-w-[calc(100%-320px)] duration-200 ease-out md:border-l md:motion-safe:animate-panel-in md:motion-reduce:animate-fade-in max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:h-[82dvh] max-md:rounded-t-[16px] max-md:shadow-[0_-8px_24px_rgb(0_0_0/0.12)] max-md:motion-safe:animate-sheet-up max-md:motion-reduce:animate-fade-in max-md:[&_[data-icon-action]]:h-10 max-md:[&_[data-icon-action]]:min-w-10 max-md:[&_[data-info-trigger]]:size-10";
  if (wide) {
    return `${shape} md:w-[480px]`;
  }
  return `${shape} md:w-[360px]`;
}

export function AgentPanel(parts: AgentPanelParts): ReactNode {
  const handleClose = parts.onClose;
  return (
    <>
      <button
        aria-label={parts.closeLabel}
        className="fixed inset-0 z-30 bg-black/30 motion-safe:animate-fade-in md:hidden"
        onClick={handleClose}
        tabIndex={-1}
        type="button"
      />
      <aside aria-label={parts.label} className={lookOf(parts.wide)}>
        <span
          aria-hidden="true"
          className="mx-auto mt-[8px] mb-[2px] h-[4px] w-[36px] rounded-full bg-border md:hidden"
        />
        {parts.children}
      </aside>
    </>
  );
}
