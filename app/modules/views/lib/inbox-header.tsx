import type { Unread, UnreadState } from "../../unread/index.ts";
import { DeletedNotice } from "./deleted-notice.tsx";
import type { InboxRows } from "./use-inbox-rows.ts";
import { InboxTabs } from "./inbox-tabs.tsx";
import { MarkAllRead } from "./mark-all-read.tsx";
import type { ReactNode } from "react";
import { openCountOf } from "./open-count.ts";

interface InboxHeaderProps {
  readonly unread: Unread;
  readonly state: UnreadState;
  readonly rows: InboxRows;
  readonly title: string;
  readonly done: boolean;
}

export function InboxHeader(props: InboxHeaderProps): ReactNode {
  const { state } = props;
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-4 border-b px-[18px] max-md:pr-14 max-md:pl-12">
        <h1 className="shrink-0 rounded-sm text-[15px] font-semibold max-md:hidden" tabIndex={-1}>
          {props.title}
        </h1>
        <InboxTabs count={openCountOf({ rows: props.rows, state })} done={props.done} />
        {state.status === "loaded" && !props.done && <MarkAllRead state={state} unread={props.unread} />}
      </header>
      <DeletedNotice />
    </>
  );
}
