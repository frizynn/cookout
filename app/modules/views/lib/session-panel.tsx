import { PanelBar, WorkPanel } from "../../design-system/agent-page.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionNew } from "./session-new.tsx";
import { SessionPanelBody } from "./session-panel-body.tsx";
import type { SessionPanelBodyProps } from "./session-panel-body.tsx";
import { SessionPanelClose } from "./session-panel-close.tsx";
import { SessionPanelTabs } from "./session-panel-tabs.tsx";
import { tabLabel } from "./session-panel-tabs-list.ts";
import { useMemo } from "react";

const TEXT = { bar: "Panel views", close: "Close the panel", resize: "Resize the panel", title: "Panel" } as const;

interface SessionPanelProps extends SessionPanelBodyProps {
  readonly view: HostSessionView;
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
    <WorkPanel
      closeLabel={TEXT.close}
      edge={edge}
      label={tabLabel(panel.tab)}
      onClose={handleClose}
      quiet={panel.tab === null}
    >
      <PanelBar label={TEXT.bar}>
        {panel.tab === null && <span className="text-[13px] text-muted-foreground">{TEXT.title}</span>}
        {panel.tab !== null && <SessionPanelTabs panel={panel} />}
        <span className="flex-1" />
        <SessionNew panel={panel} view={props.view} />
        <SessionPanelClose layout={layout} />
      </PanelBar>
      <SessionPanelBody keymap={keymap} panel={panel} route={props.route} />
    </WorkPanel>
  );
}
