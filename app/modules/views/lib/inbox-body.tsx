import { Alert, Skeleton } from "../../design-system/content.tsx";
import type { ComponentProps, ReactNode } from "react";
import { InboxSections } from "./inbox-sections.tsx";
import { OpenEmpty } from "./open-empty.tsx";
import type { UnreadState } from "../../unread/index.ts";
import { besideCountOf } from "./beside-count.ts";

const NONE = 0;

type SectionsProps = ComponentProps<typeof InboxSections>;

interface InboxBodyProps {
  readonly actions: SectionsProps["actions"];
  readonly unread: UnreadState;
  readonly me: string;
  readonly rows: SectionsProps["rows"];
  readonly selected: SectionsProps["selected"];
  readonly alertStore: SectionsProps["alertStore"];
  readonly doneNote: SectionsProps["doneNote"];
  readonly notices: SectionsProps["notices"];
}

export function InboxBody(props: InboxBodyProps): ReactNode {
  const { unread } = props;
  if (unread.status === "loading") {
    return (
      <>
        <Skeleton width="short" />
        <Skeleton width="long" />
      </>
    );
  }
  if (unread.status === "failed") {
    return <Alert>{`Couldn't load the inbox (${unread.code}): ${unread.message}`}</Alert>;
  }
  return (
    <>
      {unread.items.length + besideCountOf(unread) === NONE && <OpenEmpty />}
      <InboxSections
        actions={props.actions}
        alertStore={props.alertStore}
        doneNote={props.doneNote}
        me={props.me}
        notices={props.notices}
        rows={props.rows}
        selected={props.selected}
        unread={unread}
      />
    </>
  );
}
