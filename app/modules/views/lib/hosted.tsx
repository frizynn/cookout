import { HostedAgent } from "./hosted-agent.tsx";
import { HostedMaker } from "./hosted-maker.tsx";
import type { HostedRoute } from "../../paths/index.ts";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { useHosted } from "./use-hosted.ts";

interface HostedViewProps {
  readonly route: HostedRoute;
  readonly layout: Layout;
}

export function HostedView(props: HostedViewProps): ReactNode {
  const view = useHosted(props.route);
  if (view.maker) {
    return <HostedMaker view={view} />;
  }
  return <HostedAgent layout={props.layout} view={view} />;
}
