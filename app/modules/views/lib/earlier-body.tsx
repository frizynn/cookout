import { Alert, Skeleton } from "../../design-system/content.tsx";
import { EarlierItems } from "./earlier-items.tsx";
import { EarlierNotices } from "./earlier-notices.tsx";
import type { FeedFold } from "./use-feed-fold.ts";
import type { InboxRows } from "./use-inbox-rows.ts";
import type { InboxSelection } from "../../paths/index.ts";
import type { ReactNode } from "react";
import type { Unread } from "../../unread/index.ts";
import { heldKey } from "./use-inbox-rows.ts";
import { sinceOf } from "./earlier-since.ts";
import { useSyncExternalStore } from "react";

interface EarlierBodyProps {
  readonly unread: Pick<Unread, "alerts" | "deactivatedQuietAgents" | "deactivationOffers" | "earlier" | "nudges">;
  readonly fold: FeedFold;
  readonly label: string;
  readonly me: string;
  readonly rows: InboxRows;
  readonly selected: InboxSelection | null;
}

export function EarlierBody(props: EarlierBodyProps): ReactNode {
  const { unread } = props;
  const { earlier } = unread;
  const state = useSyncExternalStore(earlier.subscribe, earlier.snapshot);
  if (state.status === "loading") {
    return <Skeleton width="long" />;
  }
  if (state.status === "failed") {
    return <Alert>{`Couldn't load what you've read (${state.code}): ${state.message}`}</Alert>;
  }
  return (
    <>
      <EarlierNotices since={sinceOf(state)} unread={unread} />
      <EarlierItems
        alerts={unread.alerts}
        earlier={earlier}
        fold={props.fold}
        hidden={heldKey(props.rows)}
        label={props.label}
        me={props.me}
        selected={props.selected}
        state={state}
      />
    </>
  );
}
