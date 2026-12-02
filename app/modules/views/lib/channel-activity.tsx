import type { ChannelName } from "../../sdk/index.ts";
import { PanelOpenThreads } from "./panel-open-threads.tsx";
import { PanelSchedules } from "./panel-schedules.tsx";
import type { ReactNode } from "react";

interface ChannelActivityProps {
  readonly channel: ChannelName;
}

export function ChannelActivity(props: ChannelActivityProps): ReactNode {
  return (
    <>
      <PanelSchedules channel={props.channel} />
      <PanelOpenThreads channel={props.channel} />
    </>
  );
}
