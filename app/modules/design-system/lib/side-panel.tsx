import type { CSSProperties, ReactNode } from "react";
import { FLOATING, panelWidth } from "./panel-width.ts";
import type { FilesHandler } from "./drop-zone.tsx";
import type { PanelAloneParts } from "./panel-alone-parts.ts";
import { PanelEdge } from "./panel-edge.tsx";
import type { PanelEdgeParts } from "./panel-edge-parts.ts";
import type { PanelIconAction } from "./panel-icon-button.tsx";
import type { Parts } from "./parts.ts";
import { SidePanelBody } from "./side-panel-body.tsx";
import { SidePanelHeader } from "./side-panel-header.tsx";
import type { SidePanelHeaderParts } from "./side-panel-header.tsx";

interface SidePanelParts extends Parts, Omit<SidePanelHeaderParts, "action"> {
  readonly action?: PanelIconAction | null;
  readonly edge: PanelEdgeParts | null;
  readonly onFiles?: FilesHandler | null;
}

interface SideLook {
  readonly edge: PanelEdgeParts | null;
  readonly width: string;
  readonly style: CSSProperties;
}

const FILLING: SideLook = { edge: null, style: {}, width: "md:flex-1" };

function sideLook(alone: PanelAloneParts | null, edge: PanelEdgeParts | null): SideLook {
  const fitted = { edge, ...panelWidth({ edge, fixed: "md:w-[370px]" }) };
  if (alone === null) {
    return fitted;
  }
  if (alone.alone) {
    return FILLING;
  }
  return fitted;
}

export function SidePanel(parts: SidePanelParts): ReactNode {
  const alone = parts.alone ?? null;
  const look = sideLook(alone, parts.edge);
  const { edge } = look;
  const handleClose = parts.onClose;
  return (
    <aside
      aria-label={parts.label}
      className={`absolute inset-0 z-20 flex w-full flex-col bg-card outline-none md:relative md:shrink-0 ${FLOATING} motion-safe:animate-push-in ${look.width}`}
      style={look.style}
      tabIndex={-1}
    >
      {edge !== null && <PanelEdge edge={edge} />}
      <SidePanelHeader
        action={parts.action ?? null}
        alone={alone}
        closeHref={parts.closeHref}
        closeLabel={parts.closeLabel}
        detail={parts.detail}
        label={parts.label}
        menu={parts.menu}
        onClose={handleClose}
        title={parts.title}
        titling={parts.titling}
      />
      <SidePanelBody onFiles={parts.onFiles ?? null}>{parts.children}</SidePanelBody>
    </aside>
  );
}
