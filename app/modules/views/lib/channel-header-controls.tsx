import type { ChannelName } from "../../sdk/index.ts";
import { ChannelPanelToggle } from "./channel-panel-toggle.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { ScheduleCountLink } from "./schedule-count-link.tsx";
import { SubscriptionToggle } from "./subscription-toggle.tsx";
import type { SubscriptionsState } from "../../board/index.ts";

interface ChannelHeaderControlsProps {
  readonly channel: ChannelName;
  readonly subscribed: SubscriptionsState;
  readonly layout: Layout;
}

export function ChannelHeaderControls(props: ChannelHeaderControlsProps): ReactNode {
  const { subscribed } = props;
  return (
    <>
      {subscribed.status === "loaded" && <SubscriptionToggle channel={props.channel} state={subscribed} />}
      <ScheduleCountLink channel={props.channel} />
      <ChannelPanelToggle layout={props.layout} />
    </>
  );
}
