import { Feed, FeedNote, MoreButton } from "../../design-system/feed.tsx";
import { DoneDays } from "./done-days.tsx";
import type { ReactNode } from "react";
import type { Unread } from "../../unread/index.ts";
import { useDoneDays } from "./use-done-days.ts";

const TEXT = {
  empty: "Nothing done in the last 30 days.",
  kept: "Done items stay here for 30 days, then they are cleared. The messages stay in their channels and in search.",
  label: "Done",
  more: "Show earlier",
} as const;

const NONE = 0;

interface DoneFeedProps {
  readonly unread: Unread;
  readonly me: string;
}

export function DoneFeed(props: DoneFeedProps): ReactNode {
  const { days, hasMore, loading } = useDoneDays({ me: props.me, unread: props.unread });
  const handleMore = props.unread.earlier.loadMore;
  return (
    <Feed label={TEXT.label}>
      {days.length === NONE && !loading && <FeedNote place="empty">{TEXT.empty}</FeedNote>}
      <DoneDays days={days} />
      {hasMore && (
        <MoreButton loading={false} onClick={handleMore}>
          {TEXT.more}
        </MoreButton>
      )}
      <p className="mt-6 text-center text-[12.5px] text-muted-foreground text-pretty">{TEXT.kept}</p>
    </Feed>
  );
}
