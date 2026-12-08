import { PaneHeader, PaneTabLinks } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { SessionHeaderTools } from "./session-header-tools.tsx";
import type { SessionRoute } from "../../paths/index.ts";

const TEXT = { tabs: "Session views" } as const;

interface SessionHeaderProps {
  readonly route: SessionRoute;
  readonly layout: Layout;
  readonly view: HostSessionView;
  readonly open: boolean;
}

export function SessionHeader(props: SessionHeaderProps): ReactNode {
  const { view } = props;
  return (
    <PaneHeader brief={view.brief} description={view.folder} note={view.note} sans title={view.title}>
      <PaneTabLinks label={TEXT.tabs} tabs={view.tabs} />
      <SessionHeaderTools layout={props.layout} open={props.open} route={props.route} view={view} />
    </PaneHeader>
  );
}
