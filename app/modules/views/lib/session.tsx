import type { Keymap } from "../../keymap/index.ts";
import type { Layout } from "../../layout/index.ts";
import { Pane } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { SessionHeader } from "./session-header.tsx";
import type { SessionRoute } from "../../paths/index.ts";
import { SessionWorkspace } from "./session-workspace.tsx";
import { useHostSession } from "./use-host-session.ts";
import { useSessionPanel } from "./use-session-panel.ts";

interface SessionViewProps {
  readonly route: SessionRoute;
  readonly layout: Layout;
  readonly keymap: Keymap;
}

export function SessionView(props: SessionViewProps): ReactNode {
  const { keymap, layout, route } = props;
  const view = useHostSession(route);
  const panel = useSessionPanel({ keymap, layout, route });
  return (
    <Pane shown={`${route.host}/${route.session}`}>
      <SessionWorkspace keymap={keymap} panel={panel} route={route} view={view}>
        <SessionHeader layout={layout} open={panel.open} route={route} view={view} />
      </SessionWorkspace>
    </Pane>
  );
}
