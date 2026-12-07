import { Feed, FeedNote } from "../../design-system/feed.tsx";
import { Alert } from "../../design-system/content.tsx";
import { DoneDays } from "./done-days.tsx";
import { DoneMore } from "./done-more.tsx";
import type { ReactNode } from "react";
import type { Unread } from "../../unread/index.ts";
import { useDoneDays } from "./use-done-days.ts";

const TEXT = {
  empty: "Nothing done in the last 30 days.",
  kept: "Done items stay here for 30 days, then they are cleared. The messages stay in their channels and in search.",
  label: "Done",
} as const;

const NONE = 0;

interface DoneFeedProps {
  readonly unread: Unread;
  readonly me: string;
}

export function DoneFeed(props: DoneFeedProps): ReactNode {
  const { days, earlier } = useDoneDays({ me: props.me, unread: props.unread });
  return (
    <Feed label={TEXT.label}>
      {earlier.status === "failed" && (
        <Alert>{`Couldn't load what you've read (${earlier.code}): ${earlier.message}`}</Alert>
      )}
      {days.length === NONE && earlier.status === "loaded" && <FeedNote place="empty">{TEXT.empty}</FeedNote>}
      <DoneDays days={days} />
      {earlier.status === "loaded" && <DoneMore earlier={props.unread.earlier} state={earlier} />}
      <p className="mt-6 text-center text-[12.5px] text-muted-foreground text-pretty">{TEXT.kept}</p>
    </Feed>
  );
}
