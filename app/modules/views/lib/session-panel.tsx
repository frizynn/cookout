import { PanelBar, WorkPanel } from "../../design-system/agent-page.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import { SessionNew } from "./session-new.tsx";
import { SessionPanelBody } from "./session-panel-body.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { SessionPanelTabs } from "./session-panel-tabs.tsx";
import { tabLabel } from "./session-panel-tabs-list.ts";
import { useMemo } from "react";

const TEXT = { bar: "Panel views", close: "Close the panel", resize: "Resize the panel" } as const;

interface SessionPanelProps {
  readonly panel: SessionPanelShown;
  readonly view: HostSessionView;
  readonly keymap: Keymap;
}

export function SessionPanel(props: SessionPanelProps): ReactNode {
  const { keymap, panel } = props;
  const { layout, limits, width } = panel;
  const handleClose = layout.closeSessionPanel;
  const edge = useMemo(
    () => ({
      label: TEXT.resize,
      max: limits.max,
      min: limits.min,
      onClose: layout.closeSessionPanel,
      onResize: layout.resizeSessionPanel,
      side: "left" as const,
      step: limits.step,
      width,
    }),
    [layout, limits, width],
  );
  return (
    <WorkPanel closeLabel={TEXT.close} edge={edge} label={tabLabel(panel.tab)} onClose={handleClose}>
      <PanelBar label={TEXT.bar}>
        <SessionPanelTabs panel={panel} />
        <span className="flex-1" />
        <SessionNew keys={keymap.shortcutOf("showSessionTerminal").label} panel={panel} view={props.view} />
      </PanelBar>
      <SessionPanelBody keymap={keymap} panel={panel} />
    </WorkPanel>
  );
}
