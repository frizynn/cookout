import { Pane, PaneHeader, PaneTabLinks } from "../../design-system/layout.tsx";
import type { Keymap } from "../../keymap/index.ts";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { SessionHeaderTools } from "./session-header-tools.tsx";
import type { SessionRoute } from "../../paths/index.ts";
import { SessionWorkspace } from "./session-workspace.tsx";
import { useHostSession } from "./use-host-session.ts";
import { useSessionPanel } from "./use-session-panel.ts";

const TEXT = { tabs: "Session views" } as const;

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
      <PaneHeader brief={view.brief} description={view.folder} note={view.note} sans title={view.title}>
        <PaneTabLinks label={TEXT.tabs} tabs={view.tabs} />
        <SessionHeaderTools layout={layout} open={panel.open} route={route} view={view} />
      </PaneHeader>
      <SessionWorkspace keymap={keymap} panel={panel} route={route} view={view} />
    </Pane>
  );
}
