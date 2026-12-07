import { Pane, PaneHeader, PaneTabLinks, PaneTabStrip } from "../../design-system/layout.tsx";
import { HostedBody } from "./hosted-body.tsx";
import type { HostedRoute } from "../../paths/index.ts";
import type { ReactNode } from "react";
import { useHosted } from "./use-hosted.ts";

const TEXT = { tabs: "Bot sections" } as const;

interface HostedViewProps {
  readonly route: HostedRoute;
}

export function HostedView(props: HostedViewProps): ReactNode {
  const { route } = props;
  const view = useHosted(route);
  return (
    <Pane shown={`${route.host}/${route.agent}`}>
      <PaneHeader description={view.note} sans title={view.title} />
      <PaneTabStrip>
        <PaneTabLinks label={TEXT.tabs} tabs={view.tabs} />
      </PaneTabStrip>
      <HostedBody view={view} />
    </Pane>
  );
}
