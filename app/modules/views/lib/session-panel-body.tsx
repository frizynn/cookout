import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import { SessionFiles } from "./session-files.tsx";
import { SessionPanelEmpty } from "./session-panel-empty.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import type { SessionRoute } from "../../paths/index.ts";
import { SessionShells } from "./session-shells.tsx";

interface SessionPanelBodyProps {
  readonly panel: SessionPanelShown;
  readonly keymap: Keymap;
  readonly route: SessionRoute;
}

export type { SessionPanelBodyProps };

export function SessionPanelBody(props: SessionPanelBodyProps): ReactNode {
  const { panel } = props;
  if (panel.tab === "files") {
    return <SessionFiles panel={panel} />;
  }
  if (panel.tab === "terminal") {
    return <SessionShells panel={panel} />;
  }
  return <SessionPanelEmpty keymap={props.keymap} panel={panel} route={props.route} />;
}
