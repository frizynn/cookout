import { dayIn, dayTitleIn } from "../../format/index.ts";
import { AgentTimelineDay } from "../../design-system/agent-page.tsx";
import type { HostedActivity } from "../../agent-sessions/hosted-agents.ts";
import { HostedActivityRow } from "./hosted-activity-row.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useMemo } from "react";

const TEXT = { none: "Nada todavía." } as const;
const NONE = 0;

interface ActivityDay {
  readonly key: string;
  readonly title: string;
  readonly lines: readonly HostedActivity[];
}

function daysOf(lines: readonly HostedActivity[], zone: string): readonly ActivityDay[] {
  const days = new Map<string, ActivityDay>();
  for (const line of lines) {
    const time = { iso: line.at, timeZone: zone };
    const key = dayIn(time);
    const day = days.get(key) ?? { key, lines: [], title: dayTitleIn(time) };
    days.set(key, { ...day, lines: [...day.lines, line] });
  }
  return [...days.values()];
}

interface HostedActivityViewProps {
  readonly view: HostedView;
}

export function HostedActivityView(props: HostedActivityViewProps): ReactNode {
  const { view } = props;
  const { activity, zone } = view;
  const days = useMemo(() => daysOf(activity, zone), [activity, zone]);
  return (
    <>
      {view.state.loaded && activity.length === NONE && (
        <p className="text-[13px] text-muted-foreground">{TEXT.none}</p>
      )}
      {days.map((day) => (
        <AgentTimelineDay key={day.key} title={day.title}>
          {day.lines.map((line) => (
            <HostedActivityRow key={`${line.kind}-${line.ref}`} line={line} view={view} />
          ))}
        </AgentTimelineDay>
      ))}
    </>
  );
}
