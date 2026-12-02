import { PanelGroup, PanelLinkRow, PanelRow } from "../../design-system/layout.tsx";
import type { ChannelName } from "../../sdk/index.ts";
import type { ListedSchedules } from "../../board/index.ts";
import type { ReactNode } from "react";
import type { ScheduledMessage } from "../../scheduled-messages/index.ts";
import { hrefOf } from "../../paths/index.ts";
import { useChannelSchedules } from "./use-board.ts";

const TEXT = {
  label: "Scheduled messages",
  none: "None yet",
  once: "Once",
  page: "All scheduled messages",
  pageHint: "Create, pause or edit them",
} as const;

const NONE = 0;
const NO_SCHEDULES: readonly ScheduledMessage[] = [];

interface PanelSchedulesProps {
  readonly channel: ChannelName;
}

function schedulesOf(listed: ListedSchedules): readonly ScheduledMessage[] {
  if (listed.status !== "loaded") {
    return NO_SCHEDULES;
  }
  return listed.schedules;
}

function whenOf(schedule: ScheduledMessage): string {
  return `${schedule.cron ?? TEXT.once} · ${schedule.status}`;
}

export function PanelSchedules(props: PanelSchedulesProps): ReactNode {
  const { channel } = props;
  const schedules = schedulesOf(useChannelSchedules(channel));
  return (
    <PanelGroup label={TEXT.label}>
      {schedules.map((schedule) => (
        <PanelLinkRow
          detail={whenOf(schedule)}
          href={hrefOf({ channel, name: "schedules", selected: schedule.id })}
          key={schedule.id}
          title={schedule.text}
        />
      ))}
      {schedules.length === NONE && <PanelRow detail={null} title={TEXT.none} />}
      <PanelLinkRow
        detail={TEXT.pageHint}
        href={hrefOf({ channel, name: "schedules", selected: null })}
        title={TEXT.page}
      />
    </PanelGroup>
  );
}
