import { AgentChatColumn, AgentSplit } from "../../design-system/agent-page.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { Keymap } from "../../keymap/index.ts";
import type { ReactNode } from "react";
import { SessionBeside } from "./session-beside.tsx";
import { SessionBody } from "./session-body.tsx";
import { SessionPanel } from "./session-panel.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import type { SessionRoute } from "../../paths/index.ts";

interface SessionWorkspaceProps {
  readonly route: SessionRoute;
  readonly view: HostSessionView;
  readonly panel: SessionPanelShown;
  readonly keymap: Keymap;
  readonly children: ReactNode;
}

export function SessionWorkspace(props: SessionWorkspaceProps): ReactNode {
  const { panel, view } = props;
  const { beside } = panel;
  return (
    <AgentSplit>
      <AgentChatColumn>
        {props.children}
        <SessionBody route={props.route} view={view} />
      </AgentChatColumn>
      {beside !== null && (
        <SessionBeside beside={beside} key={`${beside.host}/${beside.session}`} layout={panel.layout} />
      )}
      {panel.open && <SessionPanel keymap={props.keymap} panel={panel} route={props.route} view={view} />}
    </AgentSplit>
  );
}
