import type { ComponentProps, ReactNode } from "react";
import type { Unread, UnreadState } from "../../unread/index.ts";
import { DoneFeed } from "./done-feed.tsx";
import type { InboxActionsOf } from "./use-inbox-actions.ts";
import { InboxFeed } from "./inbox-feed.tsx";
import { InboxFooter } from "./inbox-footer.tsx";
import { InboxHeader } from "./inbox-header.tsx";
import type { InboxRows } from "./use-inbox-rows.ts";
import type { InboxSelection } from "../../paths/index.ts";
import { ListPane } from "../../design-system/layout.tsx";
import { useInboxActions } from "./use-inbox-actions.ts";

const TITLE = "Inbox";

interface InboxListProps {
  readonly done: boolean;
  readonly unread: Unread;
  readonly keymap: InboxActionsOf["keymap"];
  readonly state: UnreadState;
  readonly rows: InboxRows;
  readonly me: string;
  readonly selected: InboxSelection | null;
  readonly notices: ComponentProps<typeof InboxFeed>["notices"];
}

export function InboxList(props: InboxListProps): ReactNode {
  const { me, rows, selected, state: unread } = props;
  const actions = useInboxActions({ keymap: props.keymap, unread: props.unread });
  return (
    <ListPane hiddenWhenNarrow={selected !== null}>
      <InboxHeader done={props.done} rows={rows} state={unread} title={TITLE} unread={props.unread} />
      {!props.done && (
        <InboxFeed
          actions={actions}
          label={TITLE}
          me={me}
          notices={props.notices}
          rows={rows}
          selected={selected}
          state={unread}
          unread={props.unread}
        />
      )}
      {props.done && <DoneFeed me={me} unread={props.unread} />}
      <InboxFooter doneNote={props.unread.doneNote} />
    </ListPane>
  );
}
