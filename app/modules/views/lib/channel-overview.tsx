import { ChannelAgentsGroup } from "./channel-agents-group.tsx";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import { ChannelSummary } from "./channel-summary.tsx";
import type { ReactNode } from "react";
import { WhoAnswers } from "./who-answers.tsx";

const NONE = 0;

interface ChannelOverviewProps {
  readonly panel: ChannelPanelState;
}

export function ChannelOverview(props: ChannelOverviewProps): ReactNode {
  const { panel } = props;
  return (
    <>
      <ChannelSummary panel={panel} />
      <WhoAnswers panel={panel} />
      {panel.agents.length > NONE && <ChannelAgentsGroup agents={panel.agents} />}
    </>
  );
}
