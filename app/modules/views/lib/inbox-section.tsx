import { FeedFoldHeading, FeedList, MoreButton } from "../../design-system/feed.tsx";
import { moreTextOf, useFeedFold } from "./use-feed-fold.ts";
import type { InboxRowActions } from "./use-inbox-row-menu.ts";
import { InboxRowView } from "./inbox-row-view.tsx";
import type { InboxRows } from "./use-inbox-rows.ts";
import type { InboxSelection } from "../../paths/index.ts";
import type { ReactNode } from "react";
import { isSelected } from "./use-inbox-rows.ts";

const NONE = 0;

interface InboxSectionProps {
  readonly actions: InboxRowActions;
  readonly title: string;
  readonly rows: InboxRows;
  readonly selected: InboxSelection | null;
  readonly forYou: boolean;
  readonly me: string;
  readonly besides: number;
  readonly children?: ReactNode;
}

function countOf(count: number): number | null {
  if (count === NONE) {
    return null;
  }
  return count;
}

export function InboxSection(props: InboxSectionProps): ReactNode {
  const { me, selected } = props;
  const { held } = props.rows;
  const rows = props.rows.rows.filter((row) => row.forYou === props.forYou);
  const count = rows.length + props.besides;
  const fold = useFeedFold();
  const handleToggle = fold.onToggle;
  const handleShowMore = fold.onShowMore;
  const shown = rows.slice(NONE, fold.shown);
  const left = rows.length - shown.length;
  return (
    count > NONE && (
      <>
        <FeedFoldHeading count={countOf(count)} onToggle={handleToggle} open={fold.open} title={props.title} />
        {fold.open && (
          <FeedList label={props.title}>
            {props.children}
            {shown.map((row) => (
              <InboxRowView
                actions={props.actions}
                key={row.key}
                me={me}
                row={row}
                current={isSelected({ row, selected })}
                unread={row !== held}
              />
            ))}
          </FeedList>
        )}
        {fold.open && left > NONE && (
          <MoreButton loading={false} onClick={handleShowMore}>
            {moreTextOf({ left })}
          </MoreButton>
        )}
      </>
    )
  );
}
