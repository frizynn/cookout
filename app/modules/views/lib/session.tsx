import { Pane, PaneHeader, PaneTabLinks } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { SessionBody } from "./session-body.tsx";
import { SessionMore } from "./session-more.tsx";
import type { SessionRoute } from "../../paths/index.ts";
import { useHostSession } from "./use-host-session.ts";

const TEXT = { tabs: "Session views" } as const;

interface SessionViewProps {
  readonly route: SessionRoute;
}

export function SessionView(props: SessionViewProps): ReactNode {
  const { route } = props;
  const view = useHostSession(route);
  return (
    <Pane shown={`${route.host}/${route.session}`}>
      <PaneHeader description={view.folder} note={view.note} sans title={view.title}>
        <PaneTabLinks label={TEXT.tabs} tabs={view.tabs} />
        {view.chat.refusal === null && <SessionMore view={view} />}
      </PaneHeader>
      <SessionBody route={route} view={view} />
    </Pane>
  );
}
