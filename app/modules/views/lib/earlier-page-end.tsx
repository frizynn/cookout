import type { Earlier, EarlierState } from "../../unread/index.ts";
import { EarlierMore } from "./earlier-more.tsx";
import type { FeedFold } from "./use-feed-fold.ts";
import { MoreButton } from "../../design-system/feed.tsx";
import type { ReactNode } from "react";
import { moreTextOf } from "./use-feed-fold.ts";

const NONE = 0;

interface EarlierPageEndProps {
  readonly left: number;
  readonly fold: FeedFold;
  readonly earlier: Earlier;
  readonly state: Extract<EarlierState, { readonly status: "loaded" }>;
}

export function EarlierPageEnd(props: EarlierPageEndProps): ReactNode {
  const { fold, left } = props;
  const handleShowMore = fold.onShowMore;
  if (left === NONE) {
    return <EarlierMore earlier={props.earlier} state={props.state} />;
  }
  return (
    <MoreButton loading={false} onClick={handleShowMore}>
      {moreTextOf({ left, page: fold.page })}
    </MoreButton>
  );
}
