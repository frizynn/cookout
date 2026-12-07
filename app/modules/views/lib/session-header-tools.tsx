import type { HostSessionView } from "./use-host-session.ts";
import type { Layout } from "../../layout/index.ts";
import { PanelToggle } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { SessionBesidePicker } from "./session-beside-picker.tsx";
import { SessionMore } from "./session-more.tsx";
import type { SessionRoute } from "../../paths/index.ts";

const TEXT = { panel: "Show or hide the side panel" } as const;

interface SessionHeaderToolsProps {
  readonly route: SessionRoute;
  readonly layout: Layout;
  readonly view: HostSessionView;
  readonly open: boolean;
}

export function SessionHeaderTools(props: SessionHeaderToolsProps): ReactNode {
  const { layout, view } = props;
  const handleToggle = layout.toggleSessionPanel;
  return (
    <>
      <span className="contents max-md:hidden">
        <SessionBesidePicker layout={layout} route={props.route} />
      </span>
      <PanelToggle label={TEXT.panel} onClick={handleToggle} pressed={props.open} />
      {view.chat.refusal === null && <SessionMore view={view} />}
    </>
  );
}
