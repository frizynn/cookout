import { FeedList, MoreButton } from "../../design-system/feed.tsx";
import type { Nudges, NudgesState } from "../../unread/index.ts";
import { moreTextOf, useFeedFold } from "./use-feed-fold.ts";
import type { InboxHistoryNudge } from "../../sdk/index.ts";
import { NudgeRow } from "./nudge-row.tsx";
import type { ReactNode } from "react";
import { millisOf } from "../../format/index.ts";
import { useSyncExternalStore } from "react";

const NONE = 0;
const LABEL = "Quiet threads";
const OPEN_BY_THREES = { open: true, page: 3 } as const;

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
  const fold = useFeedFold(OPEN_BY_THREES);
  const handleShowMore = fold.onShowMore;
  const read = readOf(state, props.since);
  const shown = read.slice(NONE, fold.shown);
  const left = read.length - shown.length;
  return (
    read.length > NONE && (
      <>
        <FeedList label={LABEL} titled>
          {shown.map((nudge) => (
            <NudgeRow key={nudge.id} nudge={nudge} unread={false} />
          ))}
        </FeedList>
        {left > NONE && (
          <MoreButton loading={false} onClick={handleShowMore}>
            {moreTextOf({ left, page: fold.page })}
          </MoreButton>
        )}
      </>
    )
  );
}
