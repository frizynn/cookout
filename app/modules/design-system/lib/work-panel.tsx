import type { CSSProperties, ReactNode } from "react";
import { PanelEdge } from "./panel-edge.tsx";
import type { PanelEdgeParts } from "./panel-edge-parts.ts";
import { useMemo } from "react";

interface WorkPanelParts {
  readonly label: string;
  readonly closeLabel: string;
  readonly quiet: boolean;
  readonly onClose: () => void;
  readonly edge: PanelEdgeParts;
  readonly children: ReactNode;
}

const LOOK =
  "relative flex min-h-0 shrink-0 flex-col bg-background data-[quiet=true]:bg-card md:w-(--work-width) md:max-w-[min(70%,calc(100%-320px))] md:border-l md:motion-safe:animate-panel-in md:motion-reduce:animate-fade-in max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:h-[82dvh] max-md:overflow-hidden max-md:rounded-t-[16px] max-md:shadow-[0_-8px_24px_rgb(0_0_0/0.12)] max-md:motion-safe:animate-sheet-up max-md:motion-reduce:animate-fade-in max-md:[&_[data-icon-action]]:h-10 max-md:[&_[data-icon-action]]:min-w-10";

export function WorkPanel(parts: WorkPanelParts): ReactNode {
  const handleClose = parts.onClose;
  const { width } = parts.edge;
  const style = useMemo(
    (): CSSProperties & Readonly<Record<string, string>> => ({ "--work-width": `${String(width)}px` }),
    [width],
  );
  return (
    <>
      <button
        aria-label={parts.closeLabel}
        className="fixed inset-0 z-30 bg-black/30 motion-safe:animate-fade-in md:hidden"
        onClick={handleClose}
        tabIndex={-1}
        type="button"
      />
      <aside aria-label={parts.label} className={LOOK} data-quiet={parts.quiet} style={style}>
        <PanelEdge edge={parts.edge} />
        <span
          aria-hidden="true"
          className="mx-auto mt-[8px] mb-[2px] h-[4px] w-[36px] shrink-0 rounded-full bg-border md:hidden"
        />
        {parts.children}
      </aside>
    </>
  );
}
