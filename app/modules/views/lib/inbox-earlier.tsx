import { EarlierBody } from "./earlier-body.tsx";
import { FeedFoldHeading } from "../../design-system/feed.tsx";
import type { InboxRows } from "./use-inbox-rows.ts";
import type { InboxSelection } from "../../paths/index.ts";
import type { ReactNode } from "react";
import type { Unread } from "../../unread/index.ts";
import { useFeedFold } from "./use-feed-fold.ts";

const TITLE = "Earlier";
const OPEN_BY_TENS = { open: true, page: 10 } as const;

interface InboxEarlierProps {
  readonly unread: Pick<Unread, "alerts" | "deactivatedQuietAgents" | "deactivationOffers" | "earlier" | "nudges">;
  readonly me: string;
  readonly rows: InboxRows;
  readonly selected: InboxSelection | null;
}

export function InboxEarlier(props: InboxEarlierProps): ReactNode {
  const fold = useFeedFold(OPEN_BY_TENS);
  const handleToggle = fold.onToggle;
  return (
    <>
      <FeedFoldHeading count={null} onToggle={handleToggle} open={fold.open} title={TITLE} />
      {fold.open && (
        <EarlierBody
          fold={fold}
          label={TITLE}
          me={props.me}
          rows={props.rows}
          selected={props.selected}
          unread={props.unread}
        />
      )}
    </>
  );
}
