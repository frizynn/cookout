import type { Nudges, NudgesState } from "../../unread/index.ts";
import { FeedList } from "../../design-system/feed.tsx";
import type { InboxHistoryNudge } from "../../sdk/index.ts";
import { NudgeRow } from "./nudge-row.tsx";
import type { ReactNode } from "react";
import { millisOf } from "../../format/index.ts";
import { useSyncExternalStore } from "react";

const NONE = 0;
const LABEL = "Quiet threads";

interface EarlierNudgesProps {
  readonly nudges: Nudges;
  readonly since: number;
}

function readOf(state: NudgesState, since: number): readonly InboxHistoryNudge[] {
  if (state.status !== "loaded") {
    return [];
  }
  return state.nudges.filter(({ raisedAt, read }) => read && millisOf(raisedAt) >= since);
}

export function EarlierNudges(props: EarlierNudgesProps): ReactNode {
  const state = useSyncExternalStore(props.nudges.subscribe, props.nudges.snapshot);
  const read = readOf(state, props.since);
  return (
    read.length > NONE && (
      <FeedList label={LABEL} titled>
        {read.map((nudge) => (
          <NudgeRow key={nudge.id} nudge={nudge} unread={false} />
        ))}
      </FeedList>
    )
  );
}
