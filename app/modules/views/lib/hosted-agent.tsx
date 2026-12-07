import { AgentSplit } from "../../design-system/agent-page.tsx";
import { HostedChat } from "./hosted-chat.tsx";
import { HostedHeader } from "./hosted-header.tsx";
import { HostedPanel } from "./hosted-panel.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { Layout } from "../../layout/index.ts";
import { Pane } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useHostedPanel } from "./use-hosted-panel.ts";

interface HostedAgentProps {
  readonly view: HostedView;
  readonly layout: Layout;
}

export function HostedAgent(props: HostedAgentProps): ReactNode {
  const { view } = props;
  const panel = useHostedPanel(props.layout);
  return (
    <Pane shown={`${view.route.host}/${view.route.agent}`}>
      <HostedHeader panel={panel} view={view} />
      <AgentSplit>
        <HostedChat view={view} />
        {panel.open && <HostedPanel panel={panel} view={view} />}
      </AgentSplit>
    </Pane>
  );
}
