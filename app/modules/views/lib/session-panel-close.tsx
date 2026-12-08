import { PANEL_TOGGLE, useSessionPanelToggle } from "./use-session-panel-toggle.ts";
import type { Layout } from "../../layout/index.ts";
import { PanelToggle } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

interface SessionPanelCloseProps {
  readonly layout: Layout;
}

export function SessionPanelClose(props: SessionPanelCloseProps): ReactNode {
  const handleToggle = useSessionPanelToggle(props.layout);
  return (
    <span className="contents max-md:hidden">
      <PanelToggle label={PANEL_TOGGLE} onClick={handleToggle} pressed />
    </span>
  );
}
