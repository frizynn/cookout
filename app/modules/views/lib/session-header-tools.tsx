import { PANEL_TOGGLE, useSessionPanelToggle } from "./use-session-panel-toggle.ts";
import type { HostSessionView } from "./use-host-session.ts";
import type { Layout } from "../../layout/index.ts";
import { PanelToggle } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { SessionBesidePicker } from "./session-beside-picker.tsx";
import { SessionMore } from "./session-more.tsx";
import type { SessionRoute } from "../../paths/index.ts";

function toggleLook(open: boolean): string {
  if (open) {
    return "contents md:hidden";
  }
  return "contents";
}

interface SessionHeaderToolsProps {
  readonly route: SessionRoute;
  readonly layout: Layout;
  readonly view: HostSessionView;
  readonly open: boolean;
}

export function SessionHeaderTools(props: SessionHeaderToolsProps): ReactNode {
  const { layout, view } = props;
  const handleToggle = useSessionPanelToggle(layout);
  return (
    <>
      <span className="contents max-md:hidden">
        <SessionBesidePicker layout={layout} route={props.route} />
      </span>
      <span className={toggleLook(props.open)}>
        <PanelToggle label={PANEL_TOGGLE} onClick={handleToggle} pressed={props.open} />
      </span>
      {view.chat.refusal === null && <SessionMore view={view} />}
    </>
  );
}
