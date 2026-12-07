import { Pane, PaneHeader, PaneTabLinks, PaneTabStrip } from "../../design-system/layout.tsx";
import { HostedBody } from "./hosted-body.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { tabs: "Secciones" } as const;

interface HostedMakerProps {
  readonly view: HostedView;
}

export function HostedMaker(props: HostedMakerProps): ReactNode {
  const { view } = props;
  return (
    <Pane shown={`${view.route.host}/${view.route.agent}`}>
      <PaneHeader description={view.note} sans title={view.title} />
      <PaneTabStrip>
        <PaneTabLinks label={TEXT.tabs} tabs={view.tabs} />
      </PaneTabStrip>
      <HostedBody view={view} />
    </Pane>
  );
}
